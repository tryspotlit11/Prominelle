/* ── All three AIs behind every recommendation (23 Dec) ───────────────
   Each scan asks ChatGPT, Google AI Mode and Gemini the same questions.
   ChatGPT's answers are the scan itself; the other two sit in scan.views.
   Until 23 Dec Improve read ChatGPT only, so a page Gemini reads was never
   suggested. Two shapes, both for the brand's main country:
     splitAis   one entry per AI, to build one report over all answers
     mergeAis   one entry per scan with every AI's answers, for receipts
                ("in 2 different scans" must still mean two scans) */

import { AI_NAME, type AnswerAi } from "./types";
import type { DashboardScanSummary } from "@/lib/store";

const mainViews = (s: DashboardScanSummary) => {
  const views = s.views ?? [];
  const country = views.find((v) => v.engine !== "chatgpt")?.country;
  return views.filter((v) => v.engine !== "chatgpt" && v.country === country);
};

/** The AIs that answered in these scans, ChatGPT first. */
export function aisIn(history: DashboardScanSummary[]): AnswerAi[] {
  const have = new Set<AnswerAi>(["chatgpt"]);
  for (const s of history) for (const v of mainViews(s)) have.add(v.engine);
  return (Object.keys(AI_NAME) as AnswerAi[]).filter((a) => have.has(a));
}

export function splitAis(history: DashboardScanSummary[]): DashboardScanSummary[] {
  return history.flatMap((s) => [s, ...mainViews(s).map((v) => ({ ...s, id: `${s.id}:${v.engine}`, score: v.score, questions: v.questions, delta: undefined, views: undefined }))]);
}

export function mergeAis(history: DashboardScanSummary[], ais?: AnswerAi[]): DashboardScanSummary[] {
  if (!ais?.some((a) => a !== "chatgpt")) return history;
  return history.map((s) => ({
    ...s,
    questions: [...(ais.includes("chatgpt") ? s.questions : []), ...mainViews(s).filter((v) => ais.includes(v.engine)).flatMap((v) => v.questions)],
  }));
}
