/* ── Sentiment report ────────────────────────────────────────────────────
   Pure: turns the per-answer sentiment stored on each run into the
   Sentiment page — one score, the positive/mixed/negative split, a trend
   per scan, THEMES (phrases grouped, negatives first as things to fix),
   you vs rivals, and the prompts where AI speaks least well of you.
   ───────────────────────────────────────────────────────────────────── */

import type { Polarity, SentimentPhrase } from "@/lib/sentiment";
import { headlineRuns, type ReportModel } from "@/lib/report-metrics";

export interface ThemeStat {
  theme: string;
  /** The polarity most of its phrases carry. */
  polarity: SentimentPhrase["polarity"];
  positive: number;
  negative: number;
  mixed: number;
  count: number;
  /** Distinct prompts it came up in. */
  prompts: number;
  examples: { text: string; key: string; question: string; polarity: SentimentPhrase["polarity"] }[];
}

export interface SentimentReport {
  /** Answers that named you. */
  named: number;
  /** Of those, answers with sentiment analysed. */
  analysed: number;
  /** Mean 0–100, null when nothing is analysed. */
  score: number | null;
  counts: Record<Polarity, number>;
  /** One point per scan in range, oldest first. */
  trend: { date: string; score: number | null }[];
  themes: ThemeStat[];
  /** You and rivals, by mean score (rivals scored in the same answers). */
  brands: { name: string; domain: string | null; isYou: boolean; score: number; answers: number }[];
  /** Per prompt, lowest score first. */
  prompts: { key: string; question: string; score: number; polarity: Polarity; answers: number }[];
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function buildSentiment(model: ReportModel): SentimentReport {
  const named = headlineRuns(model).filter((r) => r.youNamed);
  const done = named.filter((r) => r.sentiment);

  const counts: Record<Polarity, number> = { positive: 0, mixed: 0, negative: 0, neutral: 0 };
  for (const r of done) counts[r.sentiment!.polarity] += 1;

  const trend = [...model.scans]
    .reverse()
    .map((s) => ({ date: s.date, score: mean(done.filter((r) => r.scanId === s.id).map((r) => r.sentiment!.score)) }));

  /* Themes: phrases grouped by theme name, synonyms merged ("Rating",
     "Overall Quality", "Ranking" are all one "Overall" idea). */
  const themes = new Map<string, ThemeStat & { keys: Set<string> }>();
  for (const r of done)
    for (const p of r.sentiment!.phrases) {
      const name = canonTheme(p.theme);
      const k = name.toLowerCase();
      const t = themes.get(k) ?? { theme: name, polarity: p.polarity, positive: 0, negative: 0, mixed: 0, count: 0, prompts: 0, examples: [], keys: new Set() };
      t[p.polarity] += 1;
      t.count += 1;
      t.keys.add(r.key);
      if (t.examples.length < 4 && !t.examples.some((e) => e.text.toLowerCase() === p.text.toLowerCase()))
        t.examples.push({ text: p.text, key: r.key, question: r.question, polarity: p.polarity });
      themes.set(k, t);
    }
  const themeList: ThemeStat[] = [...themes.values()]
    .map(({ keys, ...t }) => ({
      ...t,
      prompts: keys.size,
      polarity: (t.negative > t.positive && t.negative >= t.mixed ? "negative" : t.positive >= t.mixed ? "positive" : "mixed") as ThemeStat["polarity"],
    }))
    .sort((a, b) => b.count - a.count);

  /* You vs rivals: rivals are scored inside the same answers. */
  const rivalScores = new Map<string, number[]>();
  for (const r of done)
    for (const [name, v] of Object.entries(r.sentiment!.rivals ?? {})) rivalScores.set(name, [...(rivalScores.get(name) ?? []), v]);
  const domainOf = new Map(model.brands.map((b) => [b.name, b.domain]));
  const yourScore = mean(done.map((r) => r.sentiment!.score));
  const brands = [
    ...(yourScore === null ? [] : [{ name: model.you.name, domain: model.you.domain, isYou: true, score: yourScore, answers: done.length }]),
    ...[...rivalScores.entries()]
      .filter(([, xs]) => xs.length >= 2)
      .map(([name, xs]) => ({ name, domain: domainOf.get(name) ?? null, isYou: false, score: mean(xs)!, answers: xs.length })),
  ].sort((a, b) => b.score - a.score);

  /* Per prompt. */
  const byKey = new Map<string, { question: string; scores: number[]; pols: Polarity[] }>();
  for (const r of done) {
    const e = byKey.get(r.key) ?? { question: r.question, scores: [], pols: [] };
    e.scores.push(r.sentiment!.score);
    e.pols.push(r.sentiment!.polarity);
    byKey.set(r.key, e);
  }
  const prompts = [...byKey.entries()]
    .map(([key, e]) => {
      const score = mean(e.scores)!;
      const polarity: Polarity = e.pols.includes("negative") ? "negative" : e.pols.includes("mixed") ? "mixed" : score >= 60 ? "positive" : "neutral";
      return { key, question: e.question, score, polarity, answers: e.scores.length };
    })
    .sort((a, b) => a.score - b.score);

  return { named: named.length, analysed: done.length, score: yourScore, counts, trend, themes: themeList, brands, prompts };
}

/* The model names themes freely; these are the same idea under other
   words. Keys are lower case, punctuation-free. */
const THEME_SYNONYMS: Record<string, string> = {
  overall: "Overall",
  "overall rating": "Overall",
  "overall quality": "Overall",
  "overall recommendation": "Overall",
  rating: "Overall",
  ranking: "Overall",
  quality: "Overall",
  recommendation: "Overall",
  reputation: "Overall",
  ai: "AI features",
  "ai features": "AI features",
  "ai capabilities": "AI features",
  "ai search": "AI features",
  "ai assistant": "AI features",
  "ai integration": "AI features",
  features: "Features",
  functionality: "Features",
  "feature set": "Features",
  capabilities: "Features",
  "ease of use": "Ease of use",
  usability: "Ease of use",
  "user experience": "Ease of use",
  simplicity: "Ease of use",
  flexibility: "Flexibility",
  customization: "Flexibility",
  customizability: "Flexibility",
  versatility: "Flexibility",
  value: "Value",
  "value proposition": "Value",
  "value for money": "Value",
  price: "Pricing",
  pricing: "Pricing",
  cost: "Pricing",
  "knowledge base": "Knowledge management",
  "knowledge management": "Knowledge management",
  documentation: "Documentation",
  "document management": "Documentation",
  docs: "Documentation",
  integration: "Integrations",
  integrations: "Integrations",
  support: "Support",
  "customer support": "Support",
};

/** One display name per theme idea, with "AI" written as AI. */
export function canonTheme(raw: string): string {
  const key = raw.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  if (THEME_SYNONYMS[key]) return THEME_SYNONYMS[key];
  if (!key) return raw;
  /* sentence case, keeping well-known acronyms upper case */
  const words = key.split(" ").map((w) => (/^(ai|seo|crm|api|ui|ux|roi|b2b|saas)$/.test(w) ? w.toUpperCase() : w));
  const s = words.join(" ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
