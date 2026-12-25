/* ── Facts check: is ChatGPT right about you? (12 Dec 2026) ──────────
   Pricing is the fact AI gets wrong most often (Searchable: 13.5% of
   pricing facts false; Profound: 24% of errors). For a SaaS buyer a wrong
   price, plan or free tier is a lost deal. This reads:
     · the truth: your pricing page, homepage, and your own pages ChatGPT
       cited, plus the facts you typed on This week
     · ChatGPT: the tracked answers that name you, and (on demand) two
       fresh questions in the real ChatGPT app: "how much does X cost?"
       and "what is X, who is it for?"
   and lists only CLEAR contradictions, each traced to the page ChatGPT
   cited next to it. Every issue becomes a "Fix what AI gets wrong" move.

   Rules from the 6 Dec pilot (scripts/fact-check-test.mjs): never flag a
   feature as "missing" just because the site doesn't list it, ignore tiny
   number differences and sale prices, and read the brand's own cited
   pages too (reading only the homepage made real features look invented).
   A pricing page that needs JavaScript is its own finding (BigMailer). */

import * as cheerio from "cheerio";
import { askChatGPT, liveEngineEnabled } from "@/lib/brightdata";
import type { Client } from "@/lib/clients";
import { ungroundedQuery } from "@/lib/gemini";
import { safeFetch } from "@/lib/net-guard";
import type { ReportModel } from "@/lib/report-metrics";
import { saveFactCheck } from "./store";
import type { BrandFacts, FactCheck, FactIssue } from "./types";

const PAGE_CHARS = 9000;
const PRICE_RE = /([$€£₹]\s?\d|\d+\s?(usd|eur|gbp)|\/\s?(mo|month|yr|year)\b|per (user|seat|month))/i;
const TOPICS = new Set<FactIssue["topic"]>(["pricing", "plans", "free_plan", "features", "integrations", "security", "audience", "identity", "other"]);

interface Page {
  url: string;
  text: string;
  ok: boolean;
}

async function readPage(url: string): Promise<Page> {
  try {
    const res = await safeFetch(url, { timeoutMs: 10_000, maxBytes: 2_000_000 });
    if (!res.ok) return { url, text: "", ok: false };
    const $ = cheerio.load(res.body);
    $("script, style, noscript, svg").remove();
    const text = $("body").text().replace(/\s+/g, " ").trim().slice(0, PAGE_CHARS);
    return { url: res.finalUrl || url, text, ok: text.length > 200 };
  } catch {
    return { url, text: "", ok: false };
  }
}

const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/** The pricing page: the one in your facts, else the usual paths. */
async function findPricing(domain: string, given: string): Promise<Page | null> {
  const tries = given ? [given] : [`https://${domain}/pricing`, `https://${domain}/plans`, `https://www.${domain}/pricing`];
  for (const url of tries) {
    const p = await readPage(url);
    if (p.ok) return p;
  }
  return null;
}

function factsText(f: BrandFacts): string {
  return [
    f.what && `What it is: ${f.what}`,
    f.who && `Who it's for: ${f.who}`,
    f.price && `Price: ${f.price}`,
    f.plans && `Plans: ${f.plans}`,
    f.freePlan && `Free plan / trial: ${f.freePlan}`,
    f.integrations && `Integrations: ${f.integrations}`,
    f.security && `Security: ${f.security}`,
  ]
    .filter(Boolean)
    .join("\n");
}

interface Answer {
  question: string;
  key: string;
  text: string;
  /** When ChatGPT gave it. */
  at: string;
  sources: { url: string; domain: string }[];
}

/** Tracked answers that name you: the newest per question, up to 10,
    questions about your brand first (they hold most of the facts). */
function trackedAnswers(model: ReportModel): Answer[] {
  const seen = new Set<string>();
  const out: Answer[] = [];
  const brandFirst = (r: ReportModel["runs"][number]) => Number(r.kind === "Your brand");
  for (const r of [...model.runs].sort((a, b) => brandFirst(b) - brandFirst(a) || b.date.localeCompare(a.date))) {
    if (!r.youNamed || seen.has(r.key) || !r.text) continue;
    seen.add(r.key);
    out.push({ question: r.question, key: r.key, text: r.text.slice(0, 2500), at: r.date, sources: r.sources.slice(0, 6).map((s) => ({ url: s.url, domain: s.domain })) });
    if (out.length >= 10) break;
  }
  return out;
}

/** Two fresh questions in the real ChatGPT app (on demand only: ~2 records). */
async function liveAnswers(brand: string, domain: string): Promise<Answer[]> {
  if (!liveEngineEnabled()) return [];
  const qs = [
    { key: "facts:pricing", question: `How much does ${brand} (${domain}) cost? What plans does it offer?` },
    { key: "facts:about", question: `What is ${brand} (${domain}), what does it do, and who is it for?` },
  ];
  const res = await askChatGPT(
    qs.map((q) => ({ prompt: q.question, country: "us" })),
    150_000,
  ).catch(() => [] as Awaited<ReturnType<typeof askChatGPT>>);
  return qs.flatMap((q, i) => {
    const a = res[i];
    if (!a?.text) return [];
    return [{ question: q.question, key: q.key, text: a.text.slice(0, 3000), at: new Date().toISOString(), sources: a.citations.slice(0, 6).map((c) => ({ url: c.url, domain: c.domain || hostOf(c.url) })) }];
  });
}

function prompt(brand: string, domain: string, truth: string, facts: string, answers: Answer[]): string {
  return `You check whether ChatGPT's answers about ${brand} (${domain}), a software product, contradict the official facts.

OFFICIAL FACTS (the founder typed these; treat as true):
<<<
${facts || "(none given)"}
>>>

OFFICIAL WEBSITE PAGES, fetched today (treat as true):
<<<
${truth || "(the website could not be read)"}
>>>

CHATGPT ANSWERS (numbered), with the sources ChatGPT cited:
${answers.map((a, i) => `[${i}] Question: ${a.question}\nAnswer: ${a.text}\nCited: ${a.sources.map((s) => s.url).join(" , ") || "none"}`).join("\n\n")}

TASK: list statements in the answers that CONTRADICT the official facts or pages about ${brand}: wrong price or currency, wrong plan names or limits, wrong free plan / free trial, features it clearly does not have, wrong integrations, wrong security/compliance claims, wrong audience. Only about ${brand}, never about other brands.
Rules:
- Report only when the facts or pages clearly show the true fact. If they don't mention it, don't report it.
- Never report a feature or integration as wrong just because the pages don't list it.
- Ignore tiny number differences that don't change a buying decision, and temporary sale prices.
- Quote ChatGPT exactly (max 30 words) and state the truth in plain words (max 30 words).
- severity "high" if it misleads a buyer about price, free plan or what the product is; else "medium".
- answer: the [number] of the answer the claim is in. source_url: the cited URL most likely behind the claim, or "".
- right: up to 3 short facts ChatGPT got right about ${brand} (pricing or plans first).
- identity: does ChatGPT describe the SAME company as the official pages (same product, same website ${domain})? ok=false only if the answers clearly describe a different company or product with this name, or point to a different website. says = what ChatGPT thinks ${brand} is, max 25 words. If it does, add one issue with topic "identity", severity "high".

Return ONLY JSON:
{"issues":[{"topic":"pricing|plans|free_plan|features|integrations|security|audience|identity|other","ai_says":"","truth":"","truth_from":"pricing page|homepage|your facts|your page","severity":"high|medium","answer":0,"source_url":""}],"right":[""],"identity":{"ok":true,"says":""}}`;
}

interface Parsed {
  issues?: { topic?: string; ai_says?: string; truth?: string; truth_from?: string; severity?: string; answer?: number; source_url?: string }[];
  right?: string[];
  identity?: { ok?: boolean; says?: string };
}

export async function runFactsCheck(
  ownerId: string,
  client: Client,
  model: ReportModel,
  facts: BrandFacts,
  opts: { live?: boolean } = {},
): Promise<FactCheck> {
  const domain = client.domain;
  const brand = client.brand?.brandName || client.brandName || client.displayName || domain;
  const tracked = trackedAnswers(model);
  const [pricing, home, live] = await Promise.all([
    findPricing(domain, facts.pricingUrl),
    readPage(`https://${domain}/`),
    opts.live ? liveAnswers(brand, domain) : Promise.resolve([] as Answer[]),
  ]);
  const answers = [...live, ...tracked].slice(0, 12);

  /* your own pages ChatGPT cited next to these answers (up to 2) */
  const own = new Set<string>();
  for (const a of answers) for (const s of a.sources) if (s.domain.replace(/^www\./, "").endsWith(domain.replace(/^www\./, "")) && own.size < 2) own.add(s.url.split("#")[0]);
  for (const u of [pricing?.url, home.url]) if (u) own.delete(u);
  const ownPages = (await Promise.all([...own].map(readPage))).filter((p) => p.ok);

  const pages = [pricing, home.ok ? home : null, ...ownPages].filter((p): p is Page => Boolean(p));
  const pricingReadable = pricing ? PRICE_RE.test(pricing.text) || /\bfree\b/i.test(pricing.text) : null;
  /* your own saved price, checked too: an old one ends up in every draft */
  const amounts = (t: string) => [...new Set((t.match(/[$€£₹]\s?\d[\d.,]*\d|[$€£₹]\s?\d/g) ?? []).map((x) => x.replace(/\s/g, "").replace(/\.00$/, "")))];
  const onPage = pricing ? amounts(pricing.text) : [];
  const oldPrices = onPage.length ? amounts(`${facts.price}\n${facts.plans}`).filter((a) => !onPage.includes(a)) : [];
  const base: FactCheck = {
    checkedAt: new Date().toISOString(),
    answers: answers.length,
    asked: answers.map((a) => ({ question: a.question, at: a.at })),
    pagesRead: pages.map((p) => p.url),
    pricingReadable,
    pricingUrl: pricing?.url ?? (facts.pricingUrl || null),
    ...(oldPrices.length ? { oldPrices } : {}),
    issues: [],
    right: [],
  };

  if (answers.length === 0) {
    const check = { ...base, issues: facts.check?.issues ?? [], right: facts.check?.right ?? [], error: "No ChatGPT answers name you yet, so there's nothing to check. Run a scan first." };
    if (client.id) await saveFactCheck(ownerId, client.id, facts, check).catch(() => {});
    return check;
  }

  const truth = pages.map((p) => `PAGE ${p.url}\n${p.text}`).join("\n\n");
  let parsed: Parsed = {};
  try {
    const raw = await ungroundedQuery(prompt(brand, domain, truth, factsText(facts), answers), { maxTokens: 2500, temperature: 0, timeoutMs: 60_000, maxAttempts: 2 });
    parsed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as Parsed;
  } catch {
    const check = { ...base, issues: facts.check?.issues ?? [], right: facts.check?.right ?? [], error: "The checker couldn't read the answers this time. Try again in a minute." };
    if (client.id) await saveFactCheck(ownerId, client.id, facts, check).catch(() => {});
    return check;
  }

  const issues: FactIssue[] = [];
  for (const [i, it] of (parsed.issues ?? []).entries()) {
    const aiSays = String(it.ai_says ?? "").trim().slice(0, 240);
    const truthText = String(it.truth ?? "").trim().slice(0, 240);
    if (!aiSays || !truthText) continue;
    const a = answers[Number(it.answer)] ?? answers[0];
    const src = String(it.source_url ?? "").trim();
    const fromAnswer = a.sources.find((s) => s.url === src) ?? (src.startsWith("http") ? { url: src, domain: hostOf(src) } : null);
    const topic = TOPICS.has(it.topic as FactIssue["topic"]) ? (it.topic as FactIssue["topic"]) : "other";
    issues.push({
      id: `${topic}-${i}-${aiSays.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`,
      topic,
      aiSays,
      truth: truthText,
      truthFrom: String(it.truth_from ?? "your site").slice(0, 40),
      severity: it.severity === "high" ? "high" : "medium",
      question: a.question,
      questionKey: a.key,
      source: fromAnswer,
    });
    if (issues.length >= 8) break;
  }
  /* identity: the checker's read, plus the scans' own evidence (answers
     that used the name but linked a lookalike site) */
  const confused = model.confusions[0];
  const says = String(parsed.identity?.says ?? "").trim().slice(0, 200);
  const identity = confused
    ? { ok: false, says: `Some answers use the name ${brand} but link ${confused.domain}, a different site.` }
    : parsed.identity && typeof parsed.identity.ok === "boolean"
      ? { ok: parsed.identity.ok, says }
      : null;
  const check: FactCheck = { ...base, issues, identity, right: (parsed.right ?? []).map((r) => String(r).slice(0, 160)).filter(Boolean).slice(0, 3) };
  if (client.id) await saveFactCheck(ownerId, client.id, facts, check).catch(() => {});
  return check;
}
