import { generateAnswer } from "./gemini";
import { detectMention } from "./scoring";
import type { TavilyResult } from "./tavily";

/* "unknown" is not a fourth shade of bad — it means we never got an answer
   to grade. Folding a failed call into "red" invented blind spots: a scan
   of athenahq.ai reported thirteen of them while the cold-knowledge check
   returned an empty string, i.e. every one of those calls had failed. A
   result we could not measure has to read as unmeasured. */
export type VariantDot = "green" | "grey" | "red" | "unknown";

export interface PhrasingVariant {
  phrasing: string;
  mentioned: boolean;
  position: number | null;
  dot: VariantDot;
}

export interface VariantResult {
  originalQuestion: string;
  slot: string;
  mode: "rephrase" | "repeat";
  variants: PhrasingVariant[];
  blindSpots: number;
  /** phrasings whose answer never arrived — excluded from blindSpots */
  unchecked: number;
}

export interface RepeatStats {
  runCount: number;
  mentionRate: number;
  positionSpread: [number | null, number | null];
  confidence: number;
  positions: (number | null)[];
}

function dotFromMention(mentioned: boolean, position: number | null): VariantDot {
  if (!mentioned) return "red";
  if (position !== null && position >= 1 && position <= 3) return "green";
  return "grey";
}

const REPHRASE_TEMPLATES: ((noun: string, modifier: string) => string)[] = [
  (noun, mod) => `what are the top ${noun} for ${mod}`,
  (noun, mod) => `which ${noun} do experts recommend for ${mod}`,
  (noun, mod) => `${mod} — which ${noun} should I choose`,
  (noun, mod) => `list the most popular ${noun} for ${mod}`,
  (noun, mod) => `${noun} comparison for ${mod} in 2026`,
];

export function generatePhrasings(
  nounPhrase: string,
  modifier: string,
  count: number,
): string[] {
  const phrasings: string[] = [];
  for (let i = 0; i < Math.min(count, REPHRASE_TEMPLATES.length); i++) {
    phrasings.push(REPHRASE_TEMPLATES[i](nounPhrase, modifier));
  }
  return phrasings;
}

export async function runVariants(
  originalQuestion: string,
  slot: string,
  nounPhrase: string,
  modifier: string,
  searchResults: TavilyResult[],
  brandName: string,
  variantCount: number,
): Promise<VariantResult> {
  const phrasings = generatePhrasings(nounPhrase, modifier, variantCount);

  const variants: PhrasingVariant[] = [];

  for (const phrasing of phrasings) {
    try {
      const answer = await generateAnswer(phrasing, searchResults);
      const { mentioned, position } = detectMention(answer, brandName);
      variants.push({
        phrasing,
        mentioned,
        position,
        dot: dotFromMention(mentioned, position),
      });
    } catch (err) {
      console.warn(
        `[variants] no answer for "${phrasing}":`,
        err instanceof Error ? err.message : err,
      );
      variants.push({
        phrasing,
        mentioned: false,
        position: null,
        dot: "unknown",
      });
    }
  }

  const blindSpots = variants.filter(v => v.dot === "red").length;
  const unchecked = variants.filter(v => v.dot === "unknown").length;

  return {
    originalQuestion,
    slot,
    mode: "rephrase" as const,
    variants,
    blindSpots,
    unchecked,
  };
}

export async function runRepeatVariants(
  question: string,
  slot: string,
  searchResults: TavilyResult[],
  brandName: string,
  repeatCount: number,
): Promise<VariantResult> {
  const variants: PhrasingVariant[] = [];

  for (let i = 0; i < repeatCount; i++) {
    try {
      const answer = await generateAnswer(question, searchResults);
      const { mentioned, position } = detectMention(answer, brandName);
      variants.push({
        phrasing: question,
        mentioned,
        position,
        dot: dotFromMention(mentioned, position),
      });
    } catch (err) {
      console.warn(
        `[variants] repeat run ${i + 1} failed for "${question}":`,
        err instanceof Error ? err.message : err,
      );
      variants.push({
        phrasing: question,
        mentioned: false,
        position: null,
        dot: "unknown",
      });
    }
  }

  return {
    originalQuestion: question,
    slot,
    mode: "repeat",
    variants,
    blindSpots: variants.filter(v => v.dot === "red").length,
    unchecked: variants.filter(v => v.dot === "unknown").length,
  };
}

export function computeOverallConfidence(stats: Record<string, RepeatStats>): number {
  const entries = Object.values(stats).filter(s => s.runCount > 0);
  if (entries.length === 0) return 0;
  const total = entries.reduce((sum, s) => sum + s.confidence, 0);
  return Math.round(total / entries.length);
}

export function computeRepeatStats(result: VariantResult): RepeatStats {
  const measured = result.variants.filter(v => v.dot !== "unknown");
  const runCount = measured.length;
  if (runCount === 0) {
    return { runCount: 0, mentionRate: 0, positionSpread: [null, null], confidence: 0, positions: [] };
  }

  const mentioned = measured.filter(v => v.mentioned).length;
  const mentionRate = Math.round((mentioned / runCount) * 100);

  const allPositions = measured.map(v => v.mentioned ? (v.position ?? -1) : null);
  const numericPositions = allPositions.filter((p): p is number => p !== null && p > 0);
  const positionSpread: [number | null, number | null] = numericPositions.length > 0
    ? [Math.min(...numericPositions), Math.max(...numericPositions)]
    : [null, null];

  const confidence = runCount >= 3
    ? Math.round(100 - ((positionSpread[0] !== null && positionSpread[1] !== null
        ? (positionSpread[1] - positionSpread[0]) / Math.max(positionSpread[1], 1) * 100
        : mentionRate < 100 ? 50 : 0)))
    : 0;

  return { runCount, mentionRate, positionSpread, confidence, positions: allPositions };
}
