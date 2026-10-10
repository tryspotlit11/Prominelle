/* ── Sentiment ───────────────────────────────────────────────────────────
   How AI talks about a brand, not just whether it names it.

   One small LLM pass per batch of answers (only answers that name the
   brand): a polarity, a 0–100 score, and up to three short phrases the
   answer actually says about the brand — each tagged with a theme
   ("Pricing", "Ease of use"). Grouping by theme is the step RadarKit
   skips: "Highly realistic", "High realism" and "Best realistic" are one
   theme, and a negative theme is a fix to make.

   Stored on the answer itself (QuestionData.sentiment, jsonb), so no new
   table: new scans get it at scan time, older scans can be backfilled.
   ───────────────────────────────────────────────────────────────────── */

import { ungroundedQuery } from "@/lib/gemini";

export type Polarity = "positive" | "mixed" | "negative" | "neutral";

export interface SentimentPhrase {
  /** Short, as the answer said it: "easy to set up". */
  text: string;
  /** Theme in Title Case, 1–3 words: "Ease of use". */
  theme: string;
  polarity: "positive" | "negative" | "mixed";
}

export interface AnswerSentiment {
  polarity: Polarity;
  /** 0 = very negative, 50 = neutral, 100 = very positive. */
  score: number;
  phrases: SentimentPhrase[];
  /** Same 0–100 score for rival brands this answer named. */
  rivals?: Record<string, number>;
}

const BATCH = 4;
const MAX_TEXT = 2400;

const POLARITIES = new Set(["positive", "mixed", "negative", "neutral"]);

/* Analyse every answer in `items`; returns key → sentiment. Answers that
   fail to parse are left out (shown as "not analysed"), never guessed. */
export async function analyzeSentiment(
  brand: string,
  rivals: string[],
  items: { key: string; text: string }[],
): Promise<Map<string, AnswerSentiment>> {
  const out = new Map<string, AnswerSentiment>();
  const batches: { key: string; text: string }[][] = [];
  for (let i = 0; i < items.length; i += BATCH) batches.push(items.slice(i, i + BATCH));

  await Promise.all(
    batches.map(async (batch) => {
      try {
        const text = await ungroundedQuery(prompt(brand, rivals.slice(0, 6), batch));
        const parsed = parse(text);
        batch.forEach((item, i) => {
          const s = clean(parsed[i], rivals);
          if (s) out.set(item.key, s);
        });
      } catch (err) {
        console.warn("[sentiment] batch failed:", err instanceof Error ? err.message : err);
      }
    }),
  );
  return out;
}

function prompt(brand: string, rivals: string[], batch: { text: string }[]) {
  const answers = batch
    .map((b, i) => `=== ANSWER ${i + 1} ===\n${b.text.slice(0, MAX_TEXT)}`)
    .join("\n\n");
  return `You rate how AI assistant answers talk about the brand "${brand}".

For EACH answer below return:
- "polarity": "positive", "mixed", "negative" or "neutral" — how the answer portrays ${brand} overall
- "score": 0 to 100 (0 very negative, 50 neutral/just listed, 100 strongly recommended)
- "phrases": up to 3 short phrases (2-6 words, quoted or closely paraphrased from the answer) describing ${brand}, each with a "theme" (1-3 words, Title Case, e.g. "Pricing", "Ease Of Use", "Accuracy", "Support", "Integrations") and a "polarity" ("positive", "negative" or "mixed")
- "rivals": a 0-100 score for each of these brands that the answer names: ${rivals.length ? rivals.join(", ") : "(none)"}

Only use what the answer says. If ${brand} is only listed without description, use "neutral", score 50 and no phrases.

Reply with ONLY a JSON array, one object per answer, in order. Example:
[{"polarity":"positive","score":78,"phrases":[{"text":"easy to set up","theme":"Ease Of Use","polarity":"positive"}],"rivals":{"Acme":64}}]

${answers}`;
}

function parse(text: string): unknown[] {
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start === -1 || end <= start) return [];
  try {
    const v = JSON.parse(text.slice(start, end + 1));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function titleCase(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .slice(0, 32);
}

function clean(raw: unknown, rivals: string[]): AnswerSentiment | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const polarity = String(r.polarity ?? "").toLowerCase();
  const score = Number(r.score);
  if (!POLARITIES.has(polarity) || !Number.isFinite(score)) return null;

  const phrases: SentimentPhrase[] = Array.isArray(r.phrases)
    ? (r.phrases as Record<string, unknown>[])
        .map((p) => ({
          text: String(p?.text ?? "").trim().slice(0, 80),
          theme: titleCase(String(p?.theme ?? "")),
          polarity: String(p?.polarity ?? "").toLowerCase() as SentimentPhrase["polarity"],
        }))
        .filter((p) => p.text && p.theme && ["positive", "negative", "mixed"].includes(p.polarity))
        .slice(0, 3)
    : [];

  const allowed = new Map(rivals.map((n) => [n.toLowerCase(), n]));
  const rivalScores: Record<string, number> = {};
  if (r.rivals && typeof r.rivals === "object") {
    for (const [name, v] of Object.entries(r.rivals as Record<string, unknown>)) {
      const real = allowed.get(name.toLowerCase());
      const n = Number(v);
      if (real && Number.isFinite(n)) rivalScores[real] = Math.max(0, Math.min(100, Math.round(n)));
    }
  }

  return {
    polarity: polarity as Polarity,
    score: Math.max(0, Math.min(100, Math.round(score))),
    phrases,
    rivals: Object.keys(rivalScores).length ? rivalScores : undefined,
  };
}
