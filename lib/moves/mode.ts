/* Did ChatGPT search the web for an answer, or answer from memory?

   It matters for what can move soon: a searched answer reads pages, so a
   new or changed page can show up in weeks; a memory answer only changes
   when OpenAI trains a new model, months later. Answers saved since 30 Nov
   carry ChatGPT's own flag (`searched`). For older answers, an answer that
   showed sources or ran searches clearly searched; one with neither is
   treated as memory. */

import type { Run } from "@/lib/report-metrics";
import type { QuestionData } from "@/lib/store";

export type AnswerMode = "searched" | "memory";

export function answerMode(q: Pick<QuestionData, "searched" | "citations" | "fanOuts">): AnswerMode {
  if (typeof q.searched === "boolean" && q.searched) return "searched";
  if ((q.citations?.length ?? 0) > 0 || (q.fanOuts?.length ?? 0) > 0) return "searched";
  return "memory";
}

export function runMode(r: Pick<Run, "sources">): AnswerMode {
  return r.sources.length > 0 ? "searched" : "memory";
}

/** Share of a prompt's recent runs that searched (0–1). */
export function searchedShare(runs: Pick<Run, "sources">[]): number {
  if (runs.length === 0) return 0;
  return runs.filter((r) => runMode(r) === "searched").length / runs.length;
}
