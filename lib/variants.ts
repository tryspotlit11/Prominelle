import { generateAnswer } from "./gemini";
import { detectMention } from "./scoring";
import type { TavilyResult } from "./tavily";

export type VariantDot = "green" | "grey" | "red";

export interface PhrasingVariant {
  phrasing: string;
  mentioned: boolean;
  position: number | null;
  dot: VariantDot;
}

export interface VariantResult {
  originalQuestion: string;
  slot: string;
  variants: PhrasingVariant[];
  blindSpots: number;
}

function dotFromMention(mentioned: boolean, position: number | null): VariantDot {
  if (!mentioned) return "red";
  if (position !== null && position >= 1 && position <= 5) return "green";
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
    } catch {
      variants.push({
        phrasing,
        mentioned: false,
        position: null,
        dot: "red",
      });
    }
  }

  const blindSpots = variants.filter(v => v.dot === "red").length;

  return {
    originalQuestion,
    slot,
    variants,
    blindSpots,
  };
}
