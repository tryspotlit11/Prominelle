import type { BrandInfo } from "./derive";
import { categoryQuestions } from "./prompts";
import { cleanMarket, type Market } from "./markets";

/* The setup a scan runs on, built step by step in the scan flow and shared
   by the browser (live preview) and the server (validation).

     Brand        whose brand, name, what they sell, market (country + language)
     Competitors  name + domain (the domain is only for the logo)
     Questions    suggested from the site, each switchable; the person can
                  add their own

   Nothing here imports server code, so it is safe in client bundles. */

export const MAX_COMPETITORS = 5;
/** Questions per scan (plus the one about the brand). Each question is one
    real ChatGPT answer (one Bright Data record), so this is the cost dial.
    25 matches the entry tier of the category (Peec 25–50, RadarKit 15–50,
    Profound 50) and keeps weekly tracking inside the free 5,000 records. */
export const MAX_PROMPTS = 25;
/** A brand can track more than the first scan's 25 (added later from
    Prompt research or a move), up to this; the plan's budget decides. */
export const MAX_QUESTIONS_PER_BRAND = 100;

/** The buyer topics questions are grouped into, in display order. They are
    the report's question types, so the Prompts page groups the same way. */
export const PROMPT_TOPICS = ["Discovery", "Use case", "Audience", "Problem", "Comparison", "Alternatives"] as const;
export const OWN_TOPIC = "Your questions";
const TOPIC_SET = new Set<string>([...PROMPT_TOPICS, OWN_TOPIC]);

/** Whose brand this is. "client" is the agency path. */
export type ScanFor = "own" | "client";

/** The brand fields the flow round-trips (derived from the site). */
export type SetupBrand = Omit<BrandInfo, "fromSite">;

/** The first real result, shown before sign-up: the answer to the
    discovery question the preview already asks. Nothing extra is spent. */
export interface ScanFinding {
  question: string;
  named: boolean;
  /** Brands in the order the answer names them; `you` marks this brand. */
  ranked: { name: string; you: boolean }[];
  /** Pages the answer was built from. */
  sources: { domain: string; title: string }[];
}

/** One question on the Questions step. `slot` = template slot, or
    custom_N for one the person wrote. `suggested` = an extra AI idea,
    off until the person switches it on. */
export interface PromptItem {
  text: string;
  slot: string;
  on: boolean;
  suggested?: boolean;
  /** Buyer topic (PROMPT_TOPICS), or "Your questions" for one the person wrote. */
  topic?: string;
}

export interface ScanPreview {
  domain: string;
  brand: SetupBrand;
  competitors: string[];
  /** Competitor name → website, for logos. Optional per competitor. */
  domains: Record<string, string>;
  /** Where the proposed competitors came from: the live ChatGPT answer,
      Google "<brand> vs" searches (lib/rivals.ts), or both. */
  rivalsFrom?: "answer" | "search" | "both";
  market: Market;
  prompts: PromptItem[];
  /** The question about the brand itself, in the market's language. */
  brandQuestion?: string;
  /** What the current prompts were written for; when brand, competitors or
      market change, the Questions step rewrites them (keeping custom ones). */
  promptsFor?: string;
  /** This domain already has a frozen question set: locked, so re-scans
      compare like with like. */
  frozen: boolean;
  scanFor?: ScanFor;
  finding?: ScanFinding;
  /** Questions this account can still use on a new brand (≤ MAX_PROMPTS). */
  maxQuestions?: number;
}

export interface SetupPrompt {
  text: string;
  slot: string;
  topic?: string;
}

export interface ScanSetup {
  brand: SetupBrand;
  competitors: string[];
  scanFor: ScanFor;
  market: Market;
  prompts: SetupPrompt[];
  brandQuestion?: string;
  /** Competitor name → website, from the Competitors step (logos). */
  rivalDomains?: Record<string, string>;
}

/* ── Tracked competitors (clients.competitors, migration 021) ──────── */

/** Most competitors one brand can track (the scan flow proposes 5). */
export const MAX_TRACKED = 10;

/** A competitor the person tracks for one brand. Aliases are the other
    names answers use for it ("Rothys", "On Running"), so they count too. */
export interface TrackedRival {
  name: string;
  domain?: string;
  aliases?: string[];
}

/** Validate a tracked-competitor list from the browser or the database. */
export function cleanRivals(list: unknown): TrackedRival[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: TrackedRival[] = [];
  for (const raw of list) {
    const r = (typeof raw === "string" ? { name: raw } : raw) as Record<string, unknown> | null;
    if (!r || typeof r !== "object") continue;
    const name = clean(r.name, 40);
    const key = name.toLowerCase();
    if (name.length < 2 || seen.has(key)) continue;
    seen.add(key);
    const domain = cleanHost(r.domain);
    const aliases = [
      ...new Set(
        (Array.isArray(r.aliases) ? r.aliases : [])
          .map((a) => clean(a, 40))
          .filter((a) => a.length >= 2 && a.toLowerCase() !== key),
      ),
    ].slice(0, 5);
    out.push({ name, ...(domain ? { domain } : {}), ...(aliases.length ? { aliases } : {}) });
    if (out.length === MAX_TRACKED) break;
  }
  return out;
}

/* ── pure helpers (browser + server) ─────────────────────────────── */

/* Plain words only: letters and marks (any script), digits, spaces and a
   little punctuation. Strips anything that could smuggle markup or
   instructions into a search query. */
export function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    /* ChatGPT writes "Rothy’s" with a curly apostrophe; keep it as one */
    .replace(/[‘’ʼ´`]/g, "'")
    .replace(/[^\p{L}\p{N}\p{M}\s&'.,+/()?¿!¡:%-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function cleanHost(value: unknown): string {
  if (typeof value !== "string") return "";
  const host = value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[/?#].*$/, "");
  return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(host) ? host : "";
}

export function cleanCompetitors(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of list) {
    const name = clean(raw, 40);
    const key = name.toLowerCase();
    if (name.length < 2 || seen.has(key)) continue;
    seen.add(key);
    out.push(name);
    /* the flow proposes 5, but a brand may track more (Competitors → Manage);
       a re-scan must not drop them */
    if (out.length === MAX_TRACKED) break;
  }
  return out;
}

const TEMPLATE_SLOTS = new Set([
  "discovery", "audience", "usecase_a", "problem_a", "problem_b", "comparison", "alternatives",
]);

export function cleanPrompts(list: unknown): SetupPrompt[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: SetupPrompt[] = [];
  for (const raw of list) {
    const p = (raw ?? {}) as Partial<SetupPrompt>;
    const text = clean(p.text, 160);
    const slot = typeof p.slot === "string" ? p.slot : "";
    const key = text.toLowerCase();
    if (text.length < 8 || seen.has(key)) continue;
    if (!TEMPLATE_SLOTS.has(slot) && !/^(custom|g)_\d{1,2}$/.test(slot)) continue;
    seen.add(key);
    const topic = typeof p.topic === "string" && TOPIC_SET.has(p.topic) ? p.topic : undefined;
    out.push(topic ? { text, slot, topic } : { text, slot });
    if (out.length === MAX_PROMPTS) break;
  }
  return out;
}

/* Questions read like a person typed them: first letter capital, brand
   names spelled exactly as the brands spell them ("ActiveCampaign", never
   "activecampaign"). Templates and model rewrites both come out lowercase
   otherwise. Display only — search doesn't care about case. */
export function tidyQuestion(text: string, names: string[]): string {
  /* a search ends without a full stop ("best plumber near me") */
  let out = text.trim().replace(/\s*\.+$/, "");
  for (const name of names) {
    if (name.length < 2) continue;
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "giu");
    out = out.replace(re, name);
  }
  return out.charAt(0).toLocaleUpperCase() + out.slice(1);
}

/** The template questions for a brand + competitors, all switched on. */
export function templatePrompts(brand: SetupBrand, competitors: string[]): PromptItem[] {
  const full: BrandInfo = { ...brand, fromSite: true };
  const names = [brand.brandName, ...competitors];
  return categoryQuestions(full, competitors).map((q) => ({
    text: tidyQuestion(q.question, names),
    slot: q.slot,
    on: true,
  }));
}

/** What a set of prompts depends on — see ScanPreview.promptsFor. */
export function promptSignature(p: Pick<ScanPreview, "brand" | "competitors" | "market">): string {
  return JSON.stringify([
    p.brand.brandName,
    p.brand.nounPhrase,
    p.competitors.slice(0, 2),
    p.market.country,
    p.market.language,
  ]);
}

/* a question counts once it is switched on and long enough to be a question */
export const selectedPrompts = (p: Pick<ScanPreview, "prompts">) =>
  p.prompts.filter((x) => x.on && x.text.trim().length >= 8);

/** Everything the scan asks: the chosen questions + the brand question. */
export const questionCount = (p: Pick<ScanPreview, "prompts">) => selectedPrompts(p).length + 1;

/** Next free custom_N slot. */
export function nextCustomSlot(prompts: PromptItem[]): string {
  const used = new Set(prompts.map((p) => p.slot));
  for (let i = 1; i < 100; i++) if (!used.has(`custom_${i}`)) return `custom_${i}`;
  return `custom_${Date.now() % 100}`;
}

/** Validate a setup posted by the browser. null = unusable, derive instead. */
export function parseSetup(input: unknown): ScanSetup | null {
  if (!input || typeof input !== "object") return null;
  const s = input as {
    brand?: Record<string, unknown>;
    competitors?: unknown;
    scanFor?: unknown;
    market?: unknown;
    prompts?: unknown;
    brandQuestion?: unknown;
    domains?: unknown;
  };
  const b = s.brand;
  if (!b || typeof b !== "object") return null;

  const brandName = clean(b.brandName, 60);
  const nounPhrase = clean(b.nounPhrase, 60).toLowerCase();
  if (brandName.length < 2 || nounPhrase.length < 3) return null;

  const pair = (v: unknown): [string, string] => {
    const a = Array.isArray(v) ? v : [];
    return [clean(a[0], 60), clean(a[1], 60)];
  };

  const competitors = cleanCompetitors(s.competitors);
  return {
    brand: {
      brandName,
      nounPhrase,
      category: clean(b.category, 60).toLowerCase() || nounPhrase,
      isPhysicalProduct: b.isPhysicalProduct === true,
      audience: clean(b.audience, 60),
      useCases: pair(b.useCases),
      problems: pair(b.problems),
      attribute: clean(b.attribute, 40),
      context: clean(b.context, 60),
    },
    competitors,
    rivalDomains: Object.fromEntries(
      competitors
        .map((c) => [c, cleanHost((s.domains as Record<string, unknown> | undefined)?.[c])] as const)
        .filter(([, d]) => d),
    ),
    scanFor: "own", // SaaS-only since 16 Dec: no agency/client scans
    market: cleanMarket(s.market),
    prompts: cleanPrompts(s.prompts),
    brandQuestion: clean(s.brandQuestion, 400) || undefined,
  };
}

/** The domain a sign-in/sign-up page is sending the user back to scan,
    read from its `next` param ("/scan?d=acme.com&step=run"). */
export function scanDomainFromNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/scan?")) return null;
  const d = new URLSearchParams(next.slice("/scan?".length)).get("d") ?? "";
  return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d) ? d : null;
}
