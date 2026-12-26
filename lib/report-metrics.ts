/* ── Brand report metrics ────────────────────────────────────────────────
   Pure computation behind every Brand report page (Overview, Prompts,
   Citations, Competitors). No I/O — lib/brand-report.ts loads the scans,
   this turns them into the numbers and series the pages draw.

   The data model mirrors Otterly's, mapped honestly onto ours:

     Otterly                      Prominelle
     prompt × engine × day   →    question × scan   (one "run")
     date range filter       →    scans inside the range
     tags filter             →    question type (Discovery, Use case, …)
     engine / country        →    one engine, shown as such — not faked

   Every metric is computed over runs, so a brand with one scan and a brand
   with twenty weekly scans read the same way.
   ───────────────────────────────────────────────────────────────────── */

import { isSiteRoot } from "./source-links";
import { cleanBrandName, isOwnVariant, listEntryNames, marketWords } from "@/lib/brands";
import { UNRANKED, answerPositions, classifySource, clean, type SourceKind as BaseKind } from "@/lib/verdict";
import type { DashboardScanSummary, QuestionData } from "@/lib/store";
import type { TrackedRival } from "@/lib/scan-setup";
import type { AnswerSentiment } from "@/lib/sentiment";
import type { DeltaStatus, SourceDelta } from "@/lib/deltas";
import { blockDomains, type AnswerBlock, type AnswerLink } from "@/lib/answer-blocks";

/* Site types: the report's own set adds "competitor" — a rival's own site,
   which Otterly also calls out, because you can't get listed there. */
export type SourceKind = BaseKind | "competitor";

/* ── Filters ───────────────────────────────────────────────────────── */

export type RangeKey = "latest" | "7d" | "30d" | "90d" | "all";

export const RANGES: { key: RangeKey; label: string; days: number | null }[] = [
  { key: "latest", label: "Latest scan", days: null },
  { key: "7d", label: "Last 7 days", days: 7 },
  { key: "30d", label: "Last 30 days", days: 30 },
  { key: "90d", label: "Last 90 days", days: 90 },
  { key: "all", label: "All time", days: null },
];

export type QuestionKind =
  | "Discovery"
  | "Audience"
  | "Use case"
  | "Problem"
  | "Comparison"
  | "Alternatives"
  | "Your brand"
  | "Your questions";

export const KINDS: QuestionKind[] = [
  "Discovery",
  "Audience",
  "Use case",
  "Problem",
  "Comparison",
  "Alternatives",
  "Your brand",
  "Your questions",
];

const SLOT_KIND: Record<string, QuestionKind> = {
  discovery: "Discovery",
  audience: "Audience",
  usecase_a: "Use case",
  usecase_b: "Use case",
  problem_a: "Problem",
  problem_b: "Problem",
  comparison: "Comparison",
  alternatives: "Alternatives",
  branded: "Your brand",
};

export function kindOf(q: Pick<QuestionData, "slot" | "type"> & { kind?: string }): QuestionKind {
  /* Generated questions carry their topic; older ones map from the slot. */
  if (q.kind && KINDS.includes(q.kind as QuestionKind)) return q.kind as QuestionKind;
  /* custom_N = a question the user wrote or picked from AI ideas at setup. */
  if (q.slot?.startsWith("custom_")) return "Your questions";
  return SLOT_KIND[q.slot ?? ""] ?? (q.type === "brand" ? "Your brand" : "Discovery");
}

export interface ReportFilters {
  range: RangeKey;
  kind: QuestionKind | "all";
  /** No range in the URL: buildReport picks one that can show a trend. */
  auto?: boolean;
}

export const DEFAULT_FILTERS: ReportFilters = { range: "30d", kind: "all" };

type Params = Record<string, string | string[] | undefined>;

export function parseFilters(params: Params | undefined): ReportFilters {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const range = one(params?.range);
  const kind = one(params?.type);
  const explicit = RANGES.some((r) => r.key === range);
  return {
    range: explicit ? (range as RangeKey) : DEFAULT_FILTERS.range,
    kind: KINDS.includes(kind as QuestionKind) ? (kind as QuestionKind) : "all",
    auto: !explicit,
  };
}

/* Scans are weekly or manual, not daily: a fixed "last 30 days" often holds
   one scan, and one scan can't draw a trend. With no range chosen, take
   the shortest range that holds at least two scans. */
function autoRange(history: DashboardScanSummary[], now: number): RangeKey {
  for (const key of ["30d", "90d", "all"] as const) {
    const days = RANGES.find((r) => r.key === key)!.days;
    const n = days === null ? history.length : history.filter((s) => now - new Date(s.createdAt).getTime() <= days * 86_400_000).length;
    if (n >= 2) return key;
  }
  return DEFAULT_FILTERS.range;
}

/* ── Brands and logos ──────────────────────────────────────────────── */

export interface Brand {
  name: string;
  /** Resolved website, for the real logo. null → lettered tile. */
  domain: string | null;
  isYou: boolean;
  /** false = not a tracked competitor: found ranked in the answers. */
  tracked?: boolean;
}

/* Untracked brands the answers ranked, at most this many (busiest first). */
const MAX_DISCOVERED = 15;

/* How reachable a kind of site is for a brand that wants to be on it: a
   "best tools" list or a review profile takes an email or a form; a news
   story or an encyclopedia entry mostly doesn't. Scales the gap score. */
const GAP_REACH: Partial<Record<SourceKind, number>> = {
  listicle: 1,
  review: 0.95,
  community: 0.9,
  reference: 0.7,
  web: 0.6,
};

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/* Key for comparing brand names: "Otterly.AI" ≈ "otterlyai". */
function brandKey(s: string) {
  return slug(s);
}

/* The name part of a domain: "help.shopify.com" → "shopify",
   "brand.co.uk" → "brand". */
function domainLabel(domain: string) {
  const parts = domain.toLowerCase().replace(/^www\./, "").split(".");
  if (parts.length < 2) return parts[0] ?? "";
  const sld = parts[parts.length - 2];
  if (parts.length >= 3 && ["co", "com", "org", "net", "ac", "gov"].includes(sld)) {
    return parts[parts.length - 3];
  }
  return sld;
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* Consumer answers rank products ("Cariuma OCA Low"); the competitor is
   the maker. When the answer links a site whose name spells the product's
   first words (cariuma.com.br, thousandfell.com), cut the name there:
   "Cariuma OCA Low" → "Cariuma", "Thousand Fell Court" → "Thousand Fell". */
function makerOf(name: string, linked: string[]): string {
  const words = name.split(/\s+/);
  if (words.length < 2) return name;
  const labels = new Set(linked.map(domainLabel).filter((l) => l.length >= 3));
  for (let i = 1; i < words.length; i++) {
    if (labels.has(slug(words.slice(0, i).join("")))) return words.slice(0, i).join(" ");
  }
  return name;
}

/* Find a brand's own website among the domains the answers cited. Only an
   exact name match counts ("AthenaHQ" ↔ athenahq.ai, "Ahrefs Brand Radar"
   ↔ ahrefs.com) — a wrong logo is worse than a lettered tile. */
export function resolveBrandDomain(name: string, candidates: Iterable<string>): string | null {
  const full = slug(name);
  const first = slug(name.split(/\s+/)[0] ?? "");
  /* "Otterly.AI" ↔ otterly.ai, "AthenaHQ" ↔ athenahq.ai: the name without
     a product suffix is the same brand. */
  const bare = full.replace(/(ai|hq|app|io)$/, "");
  let firstHit: string | null = null;
  let softHit: string | null = null;
  for (const d of candidates) {
    const label = domainLabel(d);
    if (!label) continue;
    if (label === full) return d.replace(/^www\./, "");
    if (!firstHit && first.length >= 4 && label === first) firstHit = d.replace(/^www\./, "");
    /* Start-ups often register "try"/"get"/"use" + name: tryprofound.com. */
    const trimmed = label.replace(/^(try|get|use|go|join|hey|hello|with)(?=[a-z]{4,}$)/, "");
    if (!softHit && ((bare.length >= 4 && label === bare) || (trimmed !== label && (trimmed === full || trimmed === bare))))
      softHit = d.replace(/^www\./, "");
  }
  return firstHit ?? softHit;
}

/* ── Runs ──────────────────────────────────────────────────────────── */

export interface RunSource {
  url: string;
  title: string;
  domain: string;
}

export interface Run {
  scanId: string;
  date: string;
  /** Stable across scans: the question slot when there is one. */
  key: string;
  question: string;
  kind: QuestionKind;
  text: string;
  sources: RunSource[];
  youNamed: boolean;
  /** brand → place in the answer (0 = named but not ranked). */
  places: Record<string, number>;
  /** The web search the engine ran for this answer. */
  search: string;
  /** "chatgpt" = real ChatGPT app answer; "simulated" = our own engine;
      "sample" = made up for the /demo report */
  engine: "chatgpt" | "google_ai_mode" | "gemini" | "simulated" | "sample";
  /** the answer as ChatGPT laid it out; absent on older scans */
  blocks?: AnswerBlock[];
  links?: AnswerLink[];
  /** How the answer talks about you (answers that name you, once analysed). */
  sentiment?: AnswerSentiment;
  /** The answer used your name but linked a lookalike company's site
      (usespotlit.ai for Spotlit) and never your own: it meant someone
      else, so youNamed is false (18 Dec, step 1). */
  confusedWith?: string;
}

/* ── Identity: name + domain, not name alone (18 Dec) ────────────────
   A name match alone counted "Spotlit (usespotlit.ai)" as us. A run that
   names you counts only if it doesn't point at a lookalike site instead
   of yours. A lookalike is a different site whose name is your name with
   a start-up prefix or suffix (try-, get-, use-, -app, -hq, -ai …). The
   same name on another TLD is NOT flagged: brands often own several. */
const LOOKALIKE_PRE = /^(try|get|use|go|join|hey|hello|with|my|the)/;
const LOOKALIKE_POST = /(app|hq|ai|io|labs|inc|team|online|software)$/;

export function isLookalike(domain: string, ownDomain: string, brandName: string): boolean {
  const d = domain.toLowerCase().replace(/^www\./, "");
  const own = ownDomain.toLowerCase().replace(/^www\./, "");
  if (!d || !own || d === own || d.endsWith("." + own) || own.endsWith("." + d)) return false;
  const label = domainLabel(d);
  const ownLabel = domainLabel(own);
  if (!label || label === ownLabel || label === slug(brandName)) return false;
  const bare = (n: string) => n.replace(LOOKALIKE_PRE, "").replace(LOOKALIKE_POST, "");
  const names = [ownLabel, slug(brandName)].filter((n) => n.length >= 4);
  const cores = new Set([...names, ...names.map(bare)].filter((n) => n.length >= 4));
  return [label.replace(LOOKALIKE_PRE, ""), label.replace(LOOKALIKE_POST, ""), bare(label)].some((c) => c !== label && cores.has(c));
}

/** The lookalike site an answer points at instead of yours, or null. */
function confusionOf(q: QuestionData, sources: RunSource[], ownDomain: string, brandName: string): string | null {
  if (!q.mentioned || !ownDomain) return null;
  const own = ownDomain.toLowerCase().replace(/^www\./, "");
  const pointed = [...blockDomains(q.blocks, q.links), ...sources.map((s) => s.domain)].map((d) => d.toLowerCase().replace(/^www\./, ""));
  if (pointed.some((d) => d === own || d.endsWith("." + own))) return null;
  return pointed.find((d) => isLookalike(d, own, brandName)) ?? null;
}

/** Does this answer name the scan's own brand? The same name + domain rule
    as the report, for code that reads saved scans directly (receipts and
    page proof): the raw `mentioned` flag is a name match only. */
export function namesYou(scan: Pick<DashboardScanSummary, "domain" | "businessName">, q: QuestionData): boolean {
  const sources = (q.citations ?? []).filter((c) => c?.url).map((c) => ({ url: c.url, title: c.title || c.url, domain: c.domain || hostOf(c.url) }));
  return q.mentioned && !confusionOf(q, sources, scan.domain || "", scan.businessName || scan.domain || "");
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/* Aliases: "Rothys" or "On Running" in an answer counts for the tracked
   "Rothy's" / "On". Positions are read from a copy with each alias
   written as its brand; the answer shown stays as ChatGPT wrote it. */
function withAliases(text: string, pairs: [string, string][]): string {
  let out = text;
  for (const [alias, name] of pairs) {
    /* no lookbehind (older Safari); "On" must not match "on" */
    const re = new RegExp(`(^|[^A-Za-z0-9])(${escapeRegExp(alias).replace(/['‘’ʼ]/g, "['‘’ʼ]")})(?![A-Za-z0-9])`, alias.length <= 3 ? "g" : "gi");
    out = out.replace(re, (_m, pre: string) => pre + name);
  }
  return out;
}

function toRun(scan: DashboardScanSummary, q: QuestionData, brands: string[], aliases: [string, string][] = [], who?: { domain: string; name: string }): Run {
  const text = clean(q.text || "");
  const places = answerPositions(aliases.length ? withAliases(text, aliases) : text, brands);
  const seen = new Set<string>();
  const sources: RunSource[] = [];
  for (const c of q.citations ?? []) {
    /* Google AI Mode may give only the site: the title tells its pages apart */
    const id = c?.url && isSiteRoot(c.url) ? `${c.url}|${c.title}` : c?.url;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    sources.push({ url: c.url, title: c.title || c.url, domain: c.domain || hostOf(c.url) });
  }
  const confusedWith = who ? confusionOf(q, sources, who.domain, who.name) : null;
  if (confusedWith && who) places.delete(who.name);
  return {
    scanId: scan.id,
    date: scan.createdAt,
    key: q.slot || q.question,
    question: q.question,
    kind: kindOf(q),
    text,
    sources,
    youNamed: q.mentioned && !confusedWith,
    places: Object.fromEntries(places),
    search: q.searchQuery || q.question,
    engine: q.engine ?? "simulated",
    ...(q.blocks?.length ? { blocks: q.blocks } : {}),
    ...(q.links?.length ? { links: q.links } : {}),
    ...(q.sentiment && !confusedWith ? { sentiment: q.sentiment } : {}),
    ...(confusedWith ? { confusedWith } : {}),
  };
}

/* ── Output shapes ─────────────────────────────────────────────────── */

export interface BrandStat extends Brand {
  /** Answers that named this brand. */
  mentions: number;
  /** mentions ÷ answers, 0–100. */
  coverage: number;
  /** Share of all brand mentions, 0–100. */
  share: number;
  /** Mean ranked place, when the brand was ranked at all. */
  avgPosition: number | null;
  /** Answers that put this brand at #1. */
  first: number;
  /** Of the answers naming it, the share placing it top 3 (0–100). */
  prominence: number;
}

export interface TrendPoint {
  scanId: string;
  date: string;
  /** brand name → coverage % in that scan. */
  values: Record<string, number>;
  /** brand name → share of voice % in that scan. */
  shares: Record<string, number>;
  /** cited site → share of that scan's citations, %. */
  sites: Record<string, number>;
  /** Your own numbers in that scan. */
  you: { mentions: number; answers: number; share: number; avgPosition: number | null };
}

export interface PromptStat {
  key: string;
  question: string;
  kind: QuestionKind;
  runs: number;
  named: number;
  coverage: number;
  avgPosition: number | null;
  citations: number;
  /** Other brands named in this prompt's answers, most often first. */
  competitors: { name: string; count: number }[];
  /** Newest first. */
  history: Run[];
  /** Coverage per scan, oldest first (for the drawer's mini trend). */
  trend: { date: string; named: boolean; place: number | null }[];
}

export interface CitationStat {
  url: string;
  title: string;
  domain: string;
  kind: SourceKind;
  /** Runs that cited this page. */
  cited: number;
  mentionsYou: boolean;
  prompts: number;
  /** Keys of the prompts whose answers cited this page. */
  promptKeys: string[];
  firstSeen: string;
  lastSeen: string;
}

export interface DomainStat {
  domain: string;
  kind: SourceKind;
  cited: number;
  /** Share of all citations, 0–100. */
  share: number;
  mentionsYou: boolean;
  pages: number;
  /** Distinct prompts whose answers cited this site. */
  prompts: number;
  /** How much getting onto this site matters, 0–100 (gaps only). */
  gapScore: number;
}

/* Change per brand between the latest scan and the one before it.
   null = nothing to compare (one scan, or no rank in one of them). */
export interface BrandDelta {
  coverage: number | null;
  share: number | null;
  avgPosition: number | null;
}

export type MetricKey = "coverage" | "share" | "avgPosition";

export const METRICS: { key: MetricKey; label: string; short: string }[] = [
  { key: "coverage", label: "Visibility rate", short: "Visibility" },
  { key: "share", label: "Share of voice", short: "Share of voice" },
  { key: "avgPosition", label: "Average position", short: "Position" },
];

export interface ChangeRow {
  domain: string;
  status: DeltaStatus;
  cited: number;
  previous: number;
  diff: number;
  mentionsYou: boolean;
  kind: SourceKind;
  title: string;
  url: string | null;
}

/* Coverage by question type — the radar's axes. */
export interface KindCoverage {
  kind: QuestionKind;
  answers: number;
  /** Distinct prompts of this type. */
  prompts: number;
  /** brand name → coverage % within this question type. */
  values: Record<string, number>;
}

export interface ReportModel {
  you: Brand;
  brands: BrandStat[];
  filters: ReportFilters;
  /** The range had no scans, so the latest scan is shown instead. */
  rangeFellBack: boolean;
  scans: { id: string; date: string; score: number }[];
  runs: Run[];
  answers: number;
  promptCount: number;
  kindsPresent: QuestionKind[];
  trend: TrendPoint[];
  /** Your numbers for EVERY scan of the brand (ignores the date range), so
      headline cards can always compare the latest scan with the one before. */
  timeline: TrendPoint[];
  byKind: KindCoverage[];
  prompts: PromptStat[];
  citations: CitationStat[];
  domains: DomainStat[];
  totalCitations: number;
  /** Source movement between the latest scan and the one before it. */
  changes: ChangeRow[] | null;
  changedSince: string | null;
  /** Per brand: latest scan vs the one before it. */
  deltas: Record<string, BrandDelta>;
  /** The headline numbers (brands, answers, trend, timeline, deltas) leave
      out the "Your brand" question: asking "what is <you>?" always names
      you, and counting it lifted visibility, position and sentiment (18 Dec). */
  brandedExcluded: boolean;
  /** Sites ChatGPT confused you with: answers that used your name but
      pointed at another company's site. Most answers first. */
  confusions: { domain: string; answers: number; questions: string[] }[];
}

/** The runs the headline numbers use: everything but the branded question
    (unless that's all there is). */
export function headlineRuns(model: Pick<ReportModel, "runs" | "brandedExcluded">): Run[] {
  return model.brandedExcluded ? model.runs.filter((r) => r.kind !== "Your brand") : model.runs;
}

/* ── The build ─────────────────────────────────────────────────────── */

export function buildReport(
  history: DashboardScanSummary[],
  filters: ReportFilters,
  now = Date.now(),
  /** The brand's stored competitor list with aliases (lib/clients.ts). */
  tracked: TrackedRival[] = [],
): ReportModel {
  const latest = history[0];
  const yourName = latest.businessName || latest.domain;

  /* Scans in range, newest first. */
  if (filters.auto) filters = { ...filters, range: autoRange(history, now) };
  const def = RANGES.find((r) => r.key === filters.range)!;
  let inRange =
    filters.range === "latest"
      ? history.slice(0, 1)
      : def.days === null
        ? history
        : history.filter((s) => now - new Date(s.createdAt).getTime() <= def.days! * 86_400_000);
  const rangeFellBack = inRange.length === 0;
  if (rangeFellBack) inRange = history.slice(0, 1);

  /* The brand's own competitor list (Competitors → Manage) when it has
     one, applied to every scan on read; otherwise every competitor any
     scan in range tracked, latest scan's first. */
  const rivalSet = new Set<string>();
  /* "Service Zoom Marketing Agency" is Service Zoom: never its own rival */
  const ownNames = [yourName, latest.domain, (latest.domain || "").replace(/\.\w+$/, "")];
  const isRival = (name: string) => !!name && brandKey(name) !== brandKey(yourName) && !isOwnVariant(brandKey(name), ownNames);
  /* Old scans stored names with the list number on ("1. First Page Sage",
     "4. Graphite", "1"): strip it and merge into the real brand, one row
     per brand. Counts are recomputed from the answers by name below. */
  const rivalKeys = new Set<string>();
  const addRival = (raw: string) => {
    const name = cleanBrandName(raw);
    const k = brandKey(name);
    if (!k || rivalKeys.has(k) || !isRival(name)) return;
    rivalKeys.add(k);
    rivalSet.add(name);
  };
  if (tracked.length) {
    for (const r of tracked) addRival(r.name);
  } else {
    for (const s of inRange) for (const c of s.competitors) addRival(c);
  }
  /* The category questions' own words: "Best SEO agency in Temecula, CA"
     makes "Temecula SEO" a restated question, not a brand (lib/brands). */
  const market = marketWords(
    inRange.flatMap((s) => s.questions.filter((q) => q.type === "category").map((q) => q.question)),
    [yourName, ...rivalSet],
  );
  /* longest alias first, so "On Running" is read before "On" */
  const aliasPairs: [string, string][] = tracked
    .flatMap((r) => (r.aliases ?? []).map((a): [string, string] => [a, cleanBrandName(r.name)]))
    .sort((a, b) => b[0].length - a[0].length);

  /* Plus every brand the answers RANKED that nobody tracks yet: a
     leaderboard of five chosen rivals hides the brands that actually beat
     you. Only list entries seen in at least two answers count, so a
     one-off line never becomes a competitor. */
  const trackedKeys = [yourName, ...rivalSet, ...aliasPairs.map(([a]) => a)].map(brandKey).filter(Boolean);
  const overlaps = (k: string) =>
    trackedKeys.some((t) => t === k || (Math.min(t.length, k.length) >= 4 && (t.startsWith(k) || k.startsWith(t))));
  /* every site any answer in range links: a plain-words name with its own
     site ("We Make Websites" ↔ wemakewebsites.com) is a real company */
  const sites = new Set(inRange.flatMap((s) => s.questions.flatMap((q) => blockDomains(q.blocks, q.links).map(domainLabel))));
  const heads = new Map<string, { name: string; n: number }>();
  for (const s of inRange)
    for (const q of s.questions) {
      const text = clean(q.text || "");
      const linked = blockDomains(q.blocks, q.links);
      /* two products of one maker in one answer count once */
      const here = new Set<string>();
      for (const entry of listEntryNames(text, market, sites)) {
        /* "1. Hemp — durable plant fiber": a material table, not a brand.
           A one-word name the same answer also writes in lower case
           ("start with hemp, … cork") is a thing, not a company. */
        if (!/\s/.test(entry) && entry !== entry.toLowerCase() && new RegExp(`\\b${escapeRegExp(entry.toLowerCase())}\\b`).test(text)) continue;
        const name = makerOf(entry, linked);
        const k = brandKey(name);
        if (!k || overlaps(k) || here.has(k)) continue;
        here.add(k);
        const e = heads.get(k) ?? { name, n: 0 };
        e.n += 1;
        heads.set(k, e);
      }
    }
  /* One brand, one row: "Otterly" and "OtterlyAI" are the same company, so
     the spelling the answers use most wins. */
  const discovered: string[] = [];
  for (const h of [...heads.values()].filter((x) => x.n >= 2).sort((a, b) => b.n - a.n)) {
    const k = brandKey(h.name);
    const dup = discovered.some((d) => {
      const t = brandKey(d);
      return Math.min(t.length, k.length) >= 4 && (t.startsWith(k) || k.startsWith(t));
    });
    if (!dup) discovered.push(h.name);
    if (discovered.length >= MAX_DISCOVERED) break;
  }
  const untracked = new Set(discovered);
  const allNames = [yourName, ...rivalSet, ...discovered];

  const who = { domain: latest.domain || "", name: yourName };
  const allRuns = inRange.flatMap((s) => s.questions.map((q) => toRun(s, q, allNames, aliasPairs, who)));
  const kindsPresent = KINDS.filter((k) => allRuns.some((r) => r.kind === k));
  const runs = filters.kind === "all" ? allRuns : allRuns.filter((r) => r.kind === filters.kind);
  /* headline runs: "all" leaves out the branded question when others exist */
  const unbranded = (list: Run[]) => list.filter((r) => r.kind !== "Your brand");
  const brandedExcluded = filters.kind === "all" && unbranded(allRuns).length > 0 && unbranded(allRuns).length < allRuns.length;
  const headOf = (list: Run[]) => (brandedExcluded ? unbranded(list) : list);
  const head = headOf(runs);

  /* Logos: resolve against every cited domain in range. */
  const citedDomains = new Set<string>();
  for (const s of inRange) for (const src of s.sourceList) citedDomains.add(src.domain);
  for (const r of allRuns) for (const src of r.sources) citedDomains.add(src.domain);
  /* plus the sites the answers link to: ChatGPT links each product it
     recommends ("Peec AI website" → peec.ai), which is the surest logo */
  for (const r of allRuns) for (const d of blockDomains(r.blocks, r.links)) citedDomains.add(d);
  const you: Brand = { name: yourName, domain: latest.domain || null, isYou: true };
  /* a website the person saved for a competitor wins over a guess */
  const savedSite = new Map(tracked.filter((r) => r.domain).map((r) => [cleanBrandName(r.name), r.domain!]));
  /* A product sold under its maker's site: "Confluence" lives at
     atlassian.com/software/confluence. A cited page whose path names the
     brand (first two path parts, exact) on a plain company site — not a
     review, list or community site — is that brand's home. */
  const ownSiteLabel = domainLabel(latest.domain || "");
  const pathHome = new Map<string, string>();
  /* a site that also publishes "best X" lists (zapier.com/apps/slack) is a publisher, not a maker */
  const publishers = new Set<string>();
  for (const r of allRuns)
    for (const src of r.sources)
      if (classifySource({ domain: src.domain, urls: [], titles: [src.title], citationCount: 0, brandPresent: false }) !== "web")
        publishers.add(src.domain.replace(/^www\./, ""));
  for (const r of allRuns)
    for (const src of r.sources) {
      const d = src.domain.replace(/^www\./, "");
      if (!d || domainLabel(d) === ownSiteLabel || publishers.has(d)) continue;
      let parts: string[];
      try {
        parts = new URL(src.url).pathname.toLowerCase().split("/").filter(Boolean).slice(0, 2);
      } catch {
        continue;
      }
      for (const p of parts) {
        const k = slug(p);
        if (k.length >= 4 && !pathHome.has(k)) pathHome.set(k, d);
      }
    }
  const makerSite = (name: string) => pathHome.get(slug(name)) ?? null;
  const domainFor = (name: string) =>
    name === yourName
      ? you.domain
      : savedSite.get(name) ?? resolveBrandDomain(name, citedDomains) ?? makerSite(name);
  const isTracked = (name: string) => !untracked.has(name);

  /* Per-brand stats. */
  const answers = head.length;
  const brands = statsFor(head, allNames, yourName, domainFor, isTracked).sort(
    (a, b) =>
      b.mentions - a.mentions ||
      (a.avgPosition ?? 99) - (b.avgPosition ?? 99) ||
      Number(b.isYou) - Number(a.isYou),
  );

  /* Latest scan vs the one before it, per brand (whatever the range). */
  const deltas: Record<string, BrandDelta> = {};
  if (history.length >= 2) {
    const scanRuns = (s: DashboardScanSummary) =>
      headOf(s.questions
        .map((q) => toRun(s, q, allNames, aliasPairs, who))
        .filter((r) => filters.kind === "all" || r.kind === filters.kind));
    const last = new Map(statsFor(scanRuns(history[0]), allNames, yourName, domainFor, isTracked).map((x) => [x.name, x]));
    const prev = new Map(statsFor(scanRuns(history[1]), allNames, yourName, domainFor, isTracked).map((x) => [x.name, x]));
    const diff = (x: number | null | undefined, y: number | null | undefined) =>
      x === null || x === undefined || y === null || y === undefined ? null : Math.round((x - y) * 10) / 10;
    for (const name of allNames) {
      const x = last.get(name);
      const y = prev.get(name);
      deltas[name] = {
        coverage: diff(x?.coverage, y?.coverage),
        share: diff(x?.share, y?.share),
        avgPosition: diff(x?.avgPosition, y?.avgPosition),
      };
    }
  }

  /* One point per scan: every brand's coverage, plus your own numbers. */
  const named = (r: Run, name: string) => (name === yourName ? r.youNamed : r.places[name] !== undefined);
  const pointFor = (scanId: string, date: string, own: Run[]): TrendPoint => {
    const n = own.length || 1;
    const values: Record<string, number> = {};
    const counts = allNames.map((name) => own.filter((r) => named(r, name)).length);
    allNames.forEach((name, i) => {
      values[name] = own.length ? (counts[i] / n) * 100 : 0;
    });
    const allCount = counts.reduce((a, b) => a + b, 0) || 1;
    const shares: Record<string, number> = {};
    allNames.forEach((name, i) => {
      shares[name] = (counts[i] / allCount) * 100;
    });
    const siteCounts = new Map<string, number>();
    for (const r of own) for (const src of r.sources) siteCounts.set(src.domain, (siteCounts.get(src.domain) ?? 0) + 1);
    const citeTotal = [...siteCounts.values()].reduce((a, b) => a + b, 0) || 1;
    const sites: Record<string, number> = {};
    for (const [d, c] of siteCounts) sites[d] = (c / citeTotal) * 100;
    const yourRanked = own
      .filter((r) => r.youNamed)
      .map((r) => r.places[yourName])
      .filter((p): p is number => p !== undefined && p !== UNRANKED);
    return {
      scanId,
      date,
      values,
      shares,
      sites,
      you: {
        mentions: counts[0],
        answers: own.length,
        share: (counts[0] / allCount) * 100,
        avgPosition: yourRanked.length ? yourRanked.reduce((a, b) => a + b, 0) / yourRanked.length : null,
      },
    };
  };

  /* Coverage per scan in range, oldest → newest. */
  const trend: TrendPoint[] = [...inRange]
    .reverse()
    .map((s) => pointFor(s.id, s.createdAt, head.filter((r) => r.scanId === s.id)));

  /* The same for every scan of the brand, for the headline cards. */
  const timeline: TrendPoint[] = [...history].reverse().map((s) => {
    const own = headOf(s.questions
      .map((q) => toRun(s, q, allNames, aliasPairs, who))
      .filter((r) => filters.kind === "all" || r.kind === filters.kind));
    return pointFor(s.id, s.createdAt, own);
  });

  /* Coverage by question type (all types, whatever the type filter). */
  const byKind: KindCoverage[] = kindsPresent.map((kind) => {
    const own = allRuns.filter((r) => r.kind === kind);
    const values: Record<string, number> = {};
    for (const name of allNames) values[name] = own.length ? (own.filter((r) => named(r, name)).length / own.length) * 100 : 0;
    return { kind, answers: own.length, prompts: new Set(own.map((r) => r.key)).size, values };
  });

  /* Prompts, grouped by stable key. */
  const byKey = new Map<string, Run[]>();
  for (const r of runs) byKey.set(r.key, [...(byKey.get(r.key) ?? []), r]);
  const prompts: PromptStat[] = [...byKey.values()].map((list) => {
    const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date));
    const named = sorted.filter((r) => r.youNamed);
    const ranked = named
      .map((r) => r.places[yourName])
      .filter((p): p is number => p !== undefined && p !== UNRANKED);
    const rivals = new Map<string, number>();
    for (const r of sorted)
      for (const name of Object.keys(r.places))
        if (name !== yourName) rivals.set(name, (rivals.get(name) ?? 0) + 1);
    return {
      key: sorted[0].key,
      question: sorted[0].question,
      kind: sorted[0].kind,
      runs: sorted.length,
      named: named.length,
      coverage: (named.length / sorted.length) * 100,
      avgPosition: ranked.length ? ranked.reduce((a, b) => a + b, 0) / ranked.length : null,
      citations: sorted.reduce((sum, r) => sum + r.sources.length, 0),
      competitors: [...rivals.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
      history: sorted,
      trend: [...sorted].reverse().map((r) => ({
        date: r.date,
        named: r.youNamed,
        place: r.youNamed ? (r.places[yourName] || null) : null,
      })),
    };
  });

  /* Which cited domains mention you: newest scan that knows the domain. */
  const presence = new Map<string, boolean>();
  for (const s of inRange)
    for (const src of s.sourceList) if (!presence.has(src.domain)) presence.set(src.domain, src.brandPresent);
  const ownLabel = domainLabel(latest.domain || "");
  const rivalLabels = new Set(
    /* the same site each brand's logo uses: a saved site, a name match, or its maker's site */
    [...rivalSet, ...discovered]
      .map((name) => domainFor(name))
      .filter((d): d is string => Boolean(d))
      .map(domainLabel),
  );
  const lookalike = (domain: string) => isLookalike(domain, latest.domain || "", yourName);
  const typeOf = (domain: string, titles: string[]): SourceKind => {
    const label = domainLabel(domain);
    if (ownLabel && label === ownLabel) return "owned";
    if (lookalike(domain)) return "competitor";
    if (rivalLabels.has(label)) return "competitor";
    return classifySource({ domain, urls: [], titles, citationCount: 0, brandPresent: false });
  };

  /* Citations per URL. */
  const byUrl = new Map<string, { src: RunSource; runs: Set<string>; keys: Set<string>; first: string; last: string }>();
  for (const r of runs)
    for (const src of r.sources) {
      const e = byUrl.get(src.url) ?? { src, runs: new Set(), keys: new Set(), first: r.date, last: r.date };
      e.runs.add(`${r.scanId}:${r.key}`);
      e.keys.add(r.key);
      if (r.date < e.first) e.first = r.date;
      if (r.date > e.last) e.last = r.date;
      byUrl.set(src.url, e);
    }
  const citations: CitationStat[] = [...byUrl.values()]
    .map(({ src, runs: rs, keys, first, last }) => ({
      url: src.url,
      title: src.title,
      domain: src.domain,
      kind: typeOf(src.domain, [src.title]),
      cited: rs.size,
      mentionsYou: !lookalike(src.domain) && (presence.get(src.domain) ?? false),
      prompts: keys.size,
      promptKeys: [...keys],
      firstSeen: first,
      lastSeen: last,
    }))
    .sort((a, b) => b.cited - a.cited || b.prompts - a.prompts);

  /* Citations per domain. */
  const byDomain = new Map<string, { cited: number; pages: Set<string>; titles: string[]; keys: Set<string> }>();
  for (const c of citations) {
    const e = byDomain.get(c.domain) ?? { cited: 0, pages: new Set(), titles: [], keys: new Set() };
    e.cited += c.cited;
    e.pages.add(c.url);
    e.titles.push(c.title);
    for (const k of c.promptKeys) e.keys.add(k);
    byDomain.set(c.domain, e);
  }
  const totalCitations = citations.reduce((sum, c) => sum + c.cited, 0);
  const domains: DomainStat[] = [...byDomain.entries()]
    .map(([domain, e]) => ({
      domain,
      kind: typeOf(domain, e.titles),
      cited: e.cited,
      share: totalCitations ? (e.cited / totalCitations) * 100 : 0,
      mentionsYou: !lookalike(domain) && (presence.get(domain) ?? false),
      pages: e.pages.size,
      prompts: e.keys.size,
      gapScore: 0,
    }))
    .sort((a, b) => b.cited - a.cited);

  /* Gap score: how much a site you're missing from matters. Mostly how
     often AI cites it (against the most-cited gap), partly how many
     different questions lean on it: a site behind five questions beats
     one cited five times for a single question. */
  const gapSites = domains.filter(isGap);
  const maxGap = Math.max(1, ...gapSites.map((d) => d.cited));
  const promptTotal = byKey.size || 1;
  for (const d of gapSites)
    d.gapScore = Math.round(
      100 *
        (0.65 * Math.sqrt(d.cited / maxGap) + 0.35 * Math.min(1, d.prompts / promptTotal)) *
        (GAP_REACH[d.kind] ?? 0.6),
    );

  /* Movement since the previous scan (Otterly's Top/New/…/Lost tabs). */
  const delta = latest.delta;
  const changes: ChangeRow[] | null = delta
    ? delta.sourceDelta.map((d: SourceDelta) => ({
        domain: d.domain,
        status: d.status,
        cited: d.citationCount,
        previous: d.previousCitationCount,
        diff: d.citationCount - d.previousCitationCount,
        mentionsYou: d.status === "lost" ? d.previousBrandPresent : d.brandPresent,
        kind: typeOf(d.domain, d.titles),
        title: d.titles[0] || d.domain,
        url: d.urls[0] ?? null,
      }))
    : null;

  return {
    you,
    brands,
    filters,
    rangeFellBack,
    scans: inRange.map((s) => ({ id: s.id, date: s.createdAt, score: s.score })),
    runs,
    answers,
    promptCount: byKey.size,
    kindsPresent,
    trend,
    timeline,
    byKind,
    prompts: prompts.sort((a, b) => b.named - a.named || b.citations - a.citations),
    citations,
    domains,
    totalCitations,
    changes,
    changedSince: delta?.previousScanDate ?? null,
    deltas,
    brandedExcluded,
    confusions: confusionsOf(allRuns),
  };
}

function confusionsOf(runs: Run[]): ReportModel["confusions"] {
  const by = new Map<string, { answers: number; questions: Set<string> }>();
  for (const r of runs) {
    if (!r.confusedWith) continue;
    const e = by.get(r.confusedWith) ?? { answers: 0, questions: new Set<string>() };
    e.answers += 1;
    e.questions.add(r.question);
    by.set(r.confusedWith, e);
  }
  return [...by.entries()]
    .sort((a, b) => b[1].answers - a[1].answers)
    .map(([domain, e]) => ({ domain, answers: e.answers, questions: [...e.questions].slice(0, 5) }));
}

/* Per-brand numbers over a set of runs. */
function statsFor(
  runs: Run[],
  allNames: string[],
  yourName: string,
  domainFor: (name: string) => string | null,
  isTracked: (name: string) => boolean,
): BrandStat[] {
  const answers = runs.length;
  const mentionsOf = (name: string) =>
    runs.filter((r) => (name === yourName ? r.youNamed : r.places[name] !== undefined));
  const totalMentions = allNames.reduce((sum, n) => sum + mentionsOf(n).length, 0) || 1;
  return allNames.map((name) => {
    const hits = mentionsOf(name);
    const ranked = hits
      .map((r) => r.places[name])
      .filter((p): p is number => p !== undefined && p !== UNRANKED);
    return {
      name,
      domain: domainFor(name),
      isYou: name === yourName,
      tracked: isTracked(name),
      mentions: hits.length,
      coverage: answers ? (hits.length / answers) * 100 : 0,
      share: (hits.length / totalMentions) * 100,
      avgPosition: ranked.length ? ranked.reduce((a, b) => a + b, 0) / ranked.length : null,
      first: ranked.filter((p) => p === 1).length,
      prominence: hits.length ? (ranked.filter((p) => p <= 3).length / hits.length) * 100 : 0,
    };
  });
}

/* Brands ordered for one metric, best first. Average rank only ranks
   brands placed in at least two answers (one lucky #1 is not a rank);
   the rest follow by mentions. */
export function rankBy(brands: BrandStat[], metric: MetricKey): BrandStat[] {
  if (metric === "avgPosition") {
    const ranked = brands.filter((b) => b.avgPosition !== null && b.mentions >= 2);
    const rest = brands.filter((b) => !ranked.includes(b));
    return [
      ...ranked.sort((a, b) => a.avgPosition! - b.avgPosition! || b.mentions - a.mentions),
      ...rest.sort((a, b) => b.mentions - a.mentions || Number(b.isYou) - Number(a.isYou)),
    ];
  }
  /* Ties go to the brand placed higher in the answers, then to you. */
  return [...brands].sort(
    (a, b) =>
      b[metric] - a[metric] ||
      b.mentions - a.mentions ||
      (a.avgPosition ?? 99) - (b.avgPosition ?? 99) ||
      Number(b.isYou) - Number(a.isYou),
  );
}

/* Your place for one metric: "#2 of 14". */
export function placeOf(brands: BrandStat[], metric: MetricKey): { place: number; of: number } {
  const order = rankBy(brands, metric);
  return { place: order.findIndex((b) => b.isYou) + 1, of: order.length };
}

/* Latest scan vs the one before it, whatever the date range. */
export function latestChange(model: ReportModel, pick: (p: TrendPoint) => number | null): number | null {
  const t = model.timeline;
  if (t.length < 2) return null;
  const a = pick(t[t.length - 2]);
  const b = pick(t[t.length - 1]);
  if (a === null || b === null) return null;
  return Math.round((b - a) * 10) / 10;
}

/* Otterly's quadrant names, rewritten to say what each means for the user. */
export type Quadrant = "Leader" | "Seen, not chosen" | "Niche" | "Invisible";

export function quadrantOf(coverage: number, prominence: number, xMid: number): Quadrant {
  const high = coverage >= xMid;
  const top = prominence >= 50;
  if (high && top) return "Leader";
  if (high) return "Seen, not chosen";
  if (top && coverage > 0) return "Niche";
  return "Invisible";
}

/* A cited site you could still get listed on: not yours, not a rival's own
   site, and not mentioning you yet. */
export function isGap(s: { kind: SourceKind; mentionsYou: boolean }): boolean {
  return !s.mentionsYou && s.kind !== "owned" && s.kind !== "competitor";
}
