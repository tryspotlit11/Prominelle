/* ── What the pages you learn from have in common ───────────────────────
   RadarKit's editor scores a draft against "terms, topics and entities"
   from the pages it studied. Ours are read from the pages the person
   picked (mostly pages ChatGPT itself cites), so every target is real:

     terms     words and phrases most of those pages use, with how often
               (scaled to this page's length): deterministic counting
     topics    the themes they cover (one small model call)
     entities  the named things they mention: brands, products, places,
               standards (same call)
     benchmark those pages' own scores, for "Avg" and "Top" on the gauge
   ───────────────────────────────────────────────────────────────────── */

import { ungroundedQuery } from "@/lib/gemini";
import { GENERIC, contentWords, scoreContent, targetWords } from "./checks";
import { plainText } from "./markdown";
import type { Baseline, ContentFormat, ContentSettings, Research, Term } from "./types";

const EDGE_STOP = new Set(
  "the a an and or for to of in on with by at as is are was were be it its this that these those your you our their from into than then more most any all also just very can will not".split(" "),
);

function tokens(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}']*/gu) ?? [];
}

/* every 1–3 word phrase whose edge words carry meaning */
function grams(words: string[]): Map<string, number> {
  const out = new Map<string, number>();
  const ok = (w: string) => w.length > 2 && !EDGE_STOP.has(w) && !GENERIC.has(w) && !/^\d+$/.test(w);
  for (let i = 0; i < words.length; i++) {
    for (let n = 1; n <= 3 && i + n <= words.length; n++) {
      const g = words.slice(i, i + n);
      if (!ok(g[0]) || !ok(g[g.length - 1])) continue;
      if (n === 1 && (g[0].length < 4 || contentWords(g[0]).length === 0)) continue;
      const k = g.join(" ");
      out.set(k, (out.get(k) ?? 0) + 1);
    }
  }
  return out;
}

const pct = (sorted: number[], p: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * p)))];

/** Terms most of the selected pages use, with a range for this page. */
export function extractTerms(pages: Baseline[], target: number, exclude: string[]): Term[] {
  const docs = pages
    .map((p) => {
      const words = tokens(plainText(p.md || p.headings.join(". ")));
      return { words: words.length, grams: grams(words) };
    })
    .filter((d) => d.words >= 80);
  if (docs.length === 0) return [];
  const minDocs = docs.length <= 2 ? 1 : Math.max(2, Math.ceil(docs.length * 0.4));
  const skip = exclude.map((e) => e.toLowerCase()).filter(Boolean);
  const all = new Set(docs.flatMap((d) => [...d.grams.keys()]));
  const rows: { term: string; df: number; avg: number; min: number; max: number; n: number }[] = [];
  for (const term of all) {
    if (skip.some((s) => term === s || term.includes(s))) continue;
    const counts = docs.map((d) => ((d.grams.get(term) ?? 0) * target) / d.words).filter((c) => c > 0);
    if (counts.length < minDocs) continue;
    const raw = docs.reduce((n, d) => n + (d.grams.get(term) ?? 0), 0);
    if (raw < 2) continue;
    const sorted = [...counts].sort((a, b) => a - b);
    const min = Math.max(1, Math.round(pct(sorted, 0.25)));
    const max = Math.max(min + 1, Math.round(pct(sorted, 0.9)));
    rows.push({ term, df: counts.length, avg: raw / docs.length, min, max, n: term.split(" ").length });
  }
  /* a phrase beats the single words inside it when it is as common, and
     single words fill at most half the list: phrases carry the topic */
  rows.sort((a, b) => b.df - a.df || b.n - a.n || b.avg - a.avg);
  const kept: typeof rows = [];
  let singles = 0;
  for (const r of rows) {
    if (r.n === 1 && kept.some((k) => k.n > 1 && k.term.split(" ").includes(r.term) && k.df >= r.df)) continue;
    if (r.n === 1 && singles >= 25) continue;
    if (r.n === 1) singles++;
    kept.push(r);
    if (kept.length >= 50) break;
  }
  return kept.map(({ term, min, max }) => ({ term, min, max }));
}

/** Topics and entities across the selected pages (one small call). */
export async function topicsAndEntities(pages: Baseline[], question: string): Promise<{ topics: string[]; entities: string[] }> {
  if (pages.length === 0) return { topics: [], entities: [] };
  const brief = pages
    .map((p, i) => `PAGE ${i + 1}: ${p.title}\nHeadings: ${p.headings.slice(0, 14).join(" | ")}\nStart: ${plainText(p.md).slice(0, 700)}`)
    .join("\n\n");
  const prompt = `These pages are cited by ChatGPT for the question "${question}".

${brief}

List what they have in common:
- "topics": 5 to 8 themes these pages cover (2-5 words each, plain words, e.g. "pricing and plans", "comfort for all-day walking")
- "entities": 10 to 20 specific named things they mention that matter to someone asking this question: brands, products, materials, standards, certifications (exact names as written). Skip company history (founders, old company names, head offices) and anything unrelated to the question.

Respond with ONLY JSON: {"topics":["..."],"entities":["..."]}`;
  try {
    const raw = await ungroundedQuery(prompt, { temperature: 0, maxTokens: 900, timeoutMs: 45_000 });
    const json = raw.match(/\{[\s\S]*\}/);
    if (!json) return { topics: [], entities: [] };
    const p = JSON.parse(json[0]) as { topics?: unknown; entities?: unknown };
    const clean = (v: unknown, max: number) =>
      (Array.isArray(v) ? v : [])
        .map((x) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, 60) : ""))
        .filter((x, i, all) => x.length >= 2 && all.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i)
        .slice(0, max);
    return { topics: clean(p.topics, 8), entities: clean(p.entities, 20) };
  } catch (err) {
    console.warn("[content-analysis] topics/entities failed:", err instanceof Error ? err.message : err);
    return { topics: [], entities: [] };
  }
}

/** Everything the editor scores against, from the selected pages. */
export async function analyzeSelected(input: {
  research: Research;
  prompt: string;
  format: ContentFormat;
  settings: ContentSettings;
}): Promise<Pick<Research, "terms" | "topics" | "entities" | "benchmark">> {
  const { research } = input;
  const pages = research.baselines.filter((b) => b.selected && b.md);
  const target = targetWords(research, input.format);
  const terms = extractTerms(pages, target, [research.brand.name]);
  const { topics, entities } = await topicsAndEntities(pages, input.prompt);
  const withTargets: Research = { ...research, terms, topics, entities };
  /* the same score, on the pages themselves (brand checks left out) */
  const scores = pages
    .filter((p) => p.words >= 150)
    .map((p) => scoreContent({ title: p.title, body: p.md, prompt: input.prompt, format: input.format, settings: input.settings, research: withTargets, forBaseline: true }).score);
  const benchmark = scores.length
    ? { avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length), top: Math.max(...scores) }
    : undefined;
  return { terms, topics, entities, ...(benchmark ? { benchmark } : {}) };
}
