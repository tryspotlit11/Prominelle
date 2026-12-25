import { NextRequest, NextResponse } from "next/server";
import { cleanDomain, deriveBrandInfo } from "@/lib/derive";
import { rankedBrands } from "@/lib/brands";
import { discoveryQuestion } from "@/lib/prompts";
import { matchesBrand } from "@/lib/scoring";
import { ungroundedQuery } from "@/lib/gemini";
import { askChatGPT, liveEngineEnabled } from "@/lib/brightdata";
import { rivalsFromSearch } from "@/lib/rivals";
import { blockDomains } from "@/lib/answer-blocks";
import { resolveBrandDomain } from "@/lib/report-metrics";
import { detectMarket, type Market } from "@/lib/markets";
import { getPreviousScan, getPromptSetForDomain } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";
import { findClient } from "@/lib/clients";
import { scanBlockFor } from "@/lib/entitlements";
import { MIN_NEW_BRAND_QUESTIONS, scanRoom } from "@/lib/tracking";
import { BlockedHostError } from "@/lib/net-guard";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import {
  MAX_COMPETITORS,
  MAX_PROMPTS,
  cleanHost,
  templatePrompts,
  type ScanFinding,
  type ScanPreview,
} from "@/lib/scan-setup";

/* The scan flow's reading step: read the site and propose a setup — brand,
   market, competitors (with domains for logos), starting questions — plus
   the first real finding. No scan runs and nothing is saved.

   Competitors come from a real ChatGPT answer (Bright Data) to "best
   {what you sell} 2026", never from a model's memory (see lib/derive.ts on
   why recall invents rivals). That same answer is the finding shown
   before sign-up. It costs one Bright Data record and takes 30 s to
   minutes, so it often misses the 70 s window: Google's "<brand> vs"
   searches (lib/rivals.ts) fill the list, real demand as well.
   The market is a first guess from the domain (lib/markets), and the
   question is asked from that country.

   For a domain scanned before, the frozen question set, its market, the
   last competitors and the last discovery answer are reused: no search
   spend, and re-scans compare like with like. */

export const maxDuration = 90;

const LIMIT = 12;
const WINDOW_MS = 10 * 60 * 1000;

function buildFinding(
  question: string,
  text: string,
  brandName: string,
  exclude: string[],
  sources: { domain: string; title: string }[],
): ScanFinding {
  const named = matchesBrand(text, brandName);
  const lower = text.toLowerCase();
  const others = rankedBrands(text, [brandName, ...exclude], 6);
  const at = (name: string) => {
    const i = lower.indexOf(name.toLowerCase());
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  const ranked = [
    ...others.map((name) => ({ name, you: false })),
    ...(named ? [{ name: brandName, you: true }] : []),
  ].sort((a, b) => at(a.name) - at(b.name));

  const seen = new Set<string>();
  const uniqueSources = sources.filter((s) => {
    if (!s.domain || seen.has(s.domain)) return false;
    seen.add(s.domain);
    return true;
  });

  return { question, named, ranked: ranked.slice(0, 6), sources: uniqueSources.slice(0, 5) };
}

/* Official websites for brand names, so the flow can show real logos (as
   Otterly does). A guess from the model's memory — fine for a logo, never
   used for scoring — and every domain stays editable. Best effort. */
async function guessDomains(names: string[]): Promise<Record<string, string>> {
  const unique = [...new Set(names)].slice(0, 12);
  if (unique.length === 0) return {};
  try {
    const raw = await ungroundedQuery(
      `Give the official website domain for each brand. Respond with ONLY a JSON object mapping each name to its bare domain (like "hubspot.com"), or null if unsure.\nBrands: ${JSON.stringify(unique)}`,
    );
    const json = raw.match(/\{[\s\S]*\}/);
    if (!json) return {};
    const parsed = JSON.parse(json[0]) as Record<string, unknown>;
    const out: Record<string, string> = {};
    for (const name of unique) {
      const host = cleanHost(parsed[name]);
      if (host) out[name] = host;
    }
    return out;
  } catch {
    return {};
  }
}

/* "Dior Forever Skin Bronzer" + dior.com → "Dior". A name whose leading
   words spell its website's name is a product of that maker. Names that
   don't match their site are kept as they are; duplicates (two Dior
   products) collapse into one competitor. */
const nameKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function makersOf(names: string[], sites: Record<string, string>, yourBrand: string) {
  const key = nameKey;
  const competitors: string[] = [];
  const domains: Record<string, string> = { ...sites };
  for (const name of names) {
    const site = sites[name];
    const label = site ? key(site.replace(/^www\./, "").split(".")[0]) : "";
    const words = name.split(/\s+/);
    let maker = name;
    for (let i = 1; label && i < words.length; i++) {
      if (key(words.slice(0, i).join("")) === label) {
        maker = words.slice(0, i).join(" ");
        break;
      }
    }
    if (key(maker) === key(yourBrand) || competitors.some((c) => key(c) === key(maker))) continue;
    competitors.push(maker);
    if (site) domains[maker] = site;
  }
  return { competitors, domains };
}

export async function POST(req: NextRequest) {
  const gate = rateLimit(`scan-preview:${clientIp(req.headers)}`, LIMIT, WINDOW_MS);
  if (!gate.ok) {
    return NextResponse.json(
      { error: "Too many scans started. Try again in a few minutes." },
      { status: 429 },
    );
  }

  const { domain } = (await req.json().catch(() => ({}))) as { domain?: string };
  const host = cleanDomain(domain ?? "");
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) {
    return NextResponse.json(
      { error: "Enter a website like mailchimp.com" },
      { status: 400 },
    );
  }
  if (!liveEngineEnabled()) {
    return NextResponse.json({ error: "Scanning is not configured." }, { status: 503 });
  }

  try {
    /* A signed-in account over its plan limit hears it here, before any
       site read or ChatGPT spend, not at the end of the flow. Signed-out
       visitors are not checked: they get a new account at sign-up. */
    const viewer = await getCurrentUser();
    let maxQuestions = MAX_PROMPTS;
    if (viewer) {
      const known = await findClient(viewer.id, host);
      const block = await scanBlockFor(viewer.id, Boolean(known));
      if (block) {
        return NextResponse.json(
          { error: block.message, limit: block.kind, upgradeUrl: block.upgradeUrl },
          { status: 402 },
        );
      }
      /* a new brand gets the questions its plan has left */
      const room = known ? null : await scanRoom(viewer.id, host);
      if (room !== null && room < MIN_NEW_BRAND_QUESTIONS) {
        return NextResponse.json(
          { error: "All the questions in your plan are in use. Stop some in Prompts to make room for this brand.", limit: "questions", upgradeUrl: "/app/prompts" },
          { status: 402 },
        );
      }
      if (room !== null) maxQuestions = Math.min(MAX_PROMPTS, room);
    }

    const { fromSite: _fromSite, ...brand } = await deriveBrandInfo(host);
    const exclude = [brand.category, host, host.replace(/\.\w+$/, "")];

    /* ── scanned before: reuse the frozen setup ─────────────────── */
    /* only this person's own earlier scan: a signed-out visitor, or someone
       else's scan of the same domain, never unlocks another account's setup */
    const frozenSet = await getPromptSetForDomain(host, viewer?.id ?? null);
    if (frozenSet?.length) {
      const previous = await getPreviousScan(host, viewer?.id ?? null);
      const discovery = previous?.questions.find((q) => q.slot === "discovery");
      /* the brand's own stored list (Competitors → Manage) first */
      const stored = viewer ? await findClient(viewer.id, host) : null;
      const competitors = stored?.competitors.length
        ? stored.competitors.slice(0, MAX_COMPETITORS).map((r) => r.name)
        : (previous?.competitors ?? []).slice(0, MAX_COMPETITORS);
      const storedSites = Object.fromEntries(
        (stored?.competitors ?? []).filter((r) => r.domain).map((r) => [r.name, r.domain!]),
      );
      const first = frozenSet[0];
      const market: Market = first?.country
        ? { country: first.country, language: first.language ?? "en" }
        : detectMarket(host);
      const finding = discovery
        ? buildFinding(
            discovery.question,
            discovery.text,
            brand.brandName,
            exclude,
            (discovery.citations ?? []).map((c) => ({ domain: c.domain, title: c.title })),
          )
        : undefined;

      const preview: ScanPreview = {
        domain: host,
        brand,
        competitors,
        domains: { ...(await guessDomains([...competitors.filter((n) => !storedSites[n]), ...(finding?.ranked.map((r) => r.name) ?? [])])), ...storedSites },
        market,
        prompts: frozenSet
          .filter((q) => q.type === "category")
          .map((q) => ({ text: q.question, slot: q.slot, on: true })),
        brandQuestion: frozenSet.find((q) => q.type === "brand")?.question,
        frozen: true,
        finding,
      };
      return NextResponse.json(preview);
    }

    /* ── first scan of this domain ──────────────────────────────── */
    const market = detectMarket(host);
    const question = discoveryQuestion(brand.nounPhrase);
    /* one real ChatGPT answer; with none in time there is no finding,
       never a guessed one. 25 s, not 70 (23 Dec): 0 of 5 answers came back
       within 70 s that day, so people waited for nothing. Meanwhile, the rivals people really compare the
       brand with on Google (lib/rivals.ts) — ready long before the answer. */
    const [[answer], searched] = await Promise.all([
      askChatGPT([{ prompt: question, country: market.country }], 25_000),
      rivalsFromSearch({
        brandName: brand.brandName,
        nounPhrase: brand.nounPhrase,
        category: brand.category,
        language: market.language,
        country: market.country,
      }),
    ]);
    const text = answer?.text ?? "";

    const named = text
      ? rankedBrands(text, [brand.brandName, ...exclude], MAX_COMPETITORS)
      : [];

    const finding = answer
      ? buildFinding(
          question,
          text,
          brand.brandName,
          exclude,
          answer.citations.map((c) => ({ domain: c.domain, title: c.title })),
        )
      : undefined;

    /* Logos: the official sites the answer itself links to first ("Peec AI
       website" → peec.ai), then a best-effort guess for the rest.
       Consumer answers rank PRODUCTS ("Dior Forever Skin Bronzer"); the
       competitor is the maker. Cut each name to the brand its website names. */
    const names = [...named, ...(finding?.ranked.map((r) => r.name) ?? [])];
    const linked = blockDomains(answer?.blocks, answer?.links);
    const fromAnswer: Record<string, string> = {};
    for (const n of names) {
      const d = resolveBrandDomain(n, linked);
      if (d) fromAnswer[n] = d;
    }
    const guessed = {
      ...(await guessDomains(names.filter((n) => !fromAnswer[n]))),
      ...fromAnswer,
    };
    const { competitors, domains } = makersOf(named, guessed, brand.brandName);

    /* the live answer's rivals lead; Google's fill the rest, so a slow
       answer no longer leaves the list (and the comparison questions) empty */
    const answerCount = competitors.length;
    for (const r of searched) {
      if (competitors.length >= MAX_COMPETITORS) break;
      if ([brand.brandName, ...competitors].some((c) => nameKey(c) === nameKey(r.name))) continue;
      competitors.push(r.name);
      if (r.domain && !domains[r.name]) domains[r.name] = r.domain;
    }
    const rivalsFrom =
      competitors.length === 0 ? undefined : answerCount === 0 ? "search" : competitors.length > answerCount ? "both" : "answer";

    const preview: ScanPreview = {
      domain: host,
      brand,
      competitors,
      domains,
      ...(rivalsFrom ? { rivalsFrom } : {}),
      market,
      /* English templates to start; the Questions step rewrites them for
         the chosen language and adds a few suggestions (promptsFor unset) */
      prompts: templatePrompts(brand, competitors),
      frozen: false,
      maxQuestions,
      finding,
    };
    return NextResponse.json(preview);
  } catch (err) {
    if (err instanceof BlockedHostError) {
      return NextResponse.json({ error: "That website could not be reached." }, { status: 400 });
    }
    console.error("[scan-preview]", err);
    return NextResponse.json(
      { error: `We couldn't read ${host}. Check the address and try again.` },
      { status: 502 },
    );
  }
}
