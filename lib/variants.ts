/* Phrasing and repeat variants re-asked the simulated engine (our own LLM
   over one Tavily search) to measure how stable an answer was. They were
   removed on 11 Oct with that engine: live scans ask the real ChatGPT app
   once per question, and breadth of questions beats repeats (engine
   research, 28 Sep). The types stay because older scans carry the data and
   the report still draws it for them. */

/* "unknown" is not a fourth shade of bad — it means we never got an answer
   to grade. */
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
