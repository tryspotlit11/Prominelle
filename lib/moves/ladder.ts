/* The stage ladder per question (Trakkr v4's "missing → mentioned →
   recommended → cited"), from real ChatGPT answers:
     missing       ChatGPT doesn't name you
     named         it names you, below the top 3
     recommended   it names you in its top 3
     cited         it names you AND cites one of your pages
   A move's receipt shows each target question's stage before the move
   and now, so progress shows even before the named-rate verdict. */

import type { ReportModel, Run } from "@/lib/report-metrics";
import { matchesTarget } from "./receipt";
import type { Move } from "./types";

export type Stage = "missing" | "named" | "recommended" | "cited";

export const STAGES: Stage[] = ["missing", "named", "recommended", "cited"];

export const STAGE_LABEL: Record<Stage, string> = {
  missing: "Missing",
  named: "Named",
  recommended: "Top 3",
  cited: "Cited",
};

export interface LadderRow {
  key: string;
  question: string;
  before: Stage | null;
  now: Stage | null;
  /** Answers read for "now". */
  runs: number;
}

export function stageOf(r: Run, ownHost: string, you: string): Stage {
  if (!r.youNamed) return "missing";
  if (ownHost && r.sources.some((s) => s.domain.replace(/^www\./, "").endsWith(ownHost))) return "cited";
  const pos = r.places[you];
  return pos && pos <= 3 ? "recommended" : "named";
}

/** Best stage across a set of answers (one scan can hold several runs). */
function best(runs: Run[], ownHost: string, you: string): Stage | null {
  if (runs.length === 0) return null;
  return runs.map((r) => stageOf(r, ownHost, you)).reduce((a, b) => (STAGES.indexOf(b) > STAGES.indexOf(a) ? b : a));
}

export function ladderFor(m: Move, model: ReportModel): LadderRow[] {
  const ownHost = (model.you.domain ?? m.domain).replace(/^www\./, "");
  const you = model.you.name;
  const since = m.startedAt ?? m.bet?.startedAt ?? null;
  return m.evidence.targets.slice(0, 12).map((t) => {
    const runs = model.runs.filter((r) => matchesTarget({ slot: r.key, question: r.question }, t)).sort((a, b) => b.date.localeCompare(a.date));
    const newest = (list: Run[]) => (list[0] ? list.filter((r) => r.scanId === list[0].scanId) : []);
    if (!since) {
      const now = newest(runs);
      return { key: t.key, question: t.question, before: null, now: best(now, ownHost, you), runs: now.length };
    }
    const before = newest(runs.filter((r) => r.date < since));
    const after = newest(runs.filter((r) => r.date >= since));
    return { key: t.key, question: t.question, before: best(before, ownHost, you), now: best(after, ownHost, you), runs: after.length };
  });
}
