/* ── Sentiment report ────────────────────────────────────────────────────
   Pure: turns the per-answer sentiment stored on each run into the
   Sentiment page — one score, the positive/mixed/negative split, a trend
   per scan, THEMES (phrases grouped, negatives first as things to fix),
   you vs rivals, and the prompts where AI speaks least well of you.
   ───────────────────────────────────────────────────────────────────── */

import type { Polarity, SentimentPhrase } from "@/lib/sentiment";
import type { ReportModel } from "@/lib/report-metrics";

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
  const named = model.runs.filter((r) => r.youNamed);
  const done = named.filter((r) => r.sentiment);

  const counts: Record<Polarity, number> = { positive: 0, mixed: 0, negative: 0, neutral: 0 };
  for (const r of done) counts[r.sentiment!.polarity] += 1;

  const trend = [...model.scans]
    .reverse()
    .map((s) => ({ date: s.date, score: mean(done.filter((r) => r.scanId === s.id).map((r) => r.sentiment!.score)) }));

  /* Themes: phrases grouped by theme name. */
  const themes = new Map<string, ThemeStat & { keys: Set<string> }>();
  for (const r of done)
    for (const p of r.sentiment!.phrases) {
      const k = p.theme.toLowerCase();
      const t = themes.get(k) ?? { theme: p.theme, polarity: p.polarity, positive: 0, negative: 0, mixed: 0, count: 0, prompts: 0, examples: [], keys: new Set() };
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
