import { answerOrder } from "./Stacks";
import { UNRANKED } from "@/lib/verdict";
import type { PromptStat } from "@/lib/report-metrics";

/* Lean row shapes for client tables, built on the server so the full
   answers never ride along. */

/* Only what the table draws — the full answers stay on the prompt page. */
export interface PromptRow {
  key: string;
  question: string;
  kind: string;
  runs: number;
  named: number;
  coverage: number;
  avgPosition: number | null;
  citations: number;
  competitors: string[];
  /** Brands in the latest answer, in the order it placed them. */
  ranking: string[];
  latestNamed: boolean;
  latestPlace: number | null;
  latestDate: string;
  /** Oldest → newest. */
  trend: { date: string; named: boolean; place: number | null }[];
}

export function toPromptRow(p: PromptStat, you: string): PromptRow {
  const latest = p.history[0];
  const place = latest?.places[you];
  return {
    key: p.key,
    question: p.question,
    kind: p.kind,
    runs: p.runs,
    named: p.named,
    coverage: p.coverage,
    avgPosition: p.avgPosition,
    citations: p.citations,
    competitors: p.competitors.map((c) => c.name),
    ranking: latest ? answerOrder(latest.places) : [],
    latestNamed: latest?.youNamed ?? false,
    latestPlace: place && place !== UNRANKED ? place : null,
    latestDate: latest?.date ?? "",
    trend: p.trend.slice(-6),
  };
}

