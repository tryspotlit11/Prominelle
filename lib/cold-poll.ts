/* The "cold-knowledge" check asked Gemini what it knew about a brand with
   no web search. It was removed on 11 Oct with the simulated engine: no
   screen showed it, and a model's memory is not what ChatGPT tells
   buyers. The type stays because scans saved before then carry the field. */

/** What the model's own memory held for this name. */
export type Recognition = "match" | "mismatch" | "unknown";

export interface ColdKnowledgeResult {
  known: boolean;
  /** false when the check never ran — `known` is then meaningless */
  available: boolean;
  recognition: Recognition;
  summary: string;
  rawResponse: string;
}
