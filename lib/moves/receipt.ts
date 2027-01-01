/* ── Receipts: the frozen bet and its verdict ─────────────────────────
   Trakkr's measured-results loop, on our metric: "named in X of N real
   ChatGPT answers" for the move's own questions.

   At Start the bet is frozen: the target questions, the baseline (the last
   three scans before the start), a window by move type, and the bar
   (the higher of baseline × 1.25 and baseline + 15 points; a third of
   answers when there is no baseline). The weekly scans fill the after side.

   Verdicts (shown as Earned · No change · Dropped · Couldn't measure,
   Trakkr v4 wording; we write "coincided", never "caused"):
     worked           named-rate after ≥ bar (from day 14) AND named in 2+
                      different scans: one lucky answer is never a win
                      (20 Dec; before, 1 of 6 from a zero baseline won)
     not_yet          window over, below the bar
     coincided_drop   window over (28+ days), 15+ points below the baseline
     couldnt_measure  fewer than 2 scans asked its questions, a week after
                      the window closed (never a loss)
   "Named" = name + domain (namesYou): a lookalike company never counts.

   A wrong-fact move is judged on the fact, not on being named: does the
   newest Facts check, on an answer given a week or more after the fix,
   still find that fact wrong? (judgeFact)
   Pure: reads saved scans only.
   ───────────────────────────────────────────────────────────────────── */

import { namesYou } from "@/lib/report-metrics";
import type { DashboardScanSummary } from "@/lib/store";
import { mergeAis } from "./ais";
import { WINDOW_DAYS, type AnswerAi, type FactCheck, type FactIssue, type MoveBet, type MoveResult, type MoveTarget, type MoveType, type Verdict } from "./types";

const DAY = 86_400_000;
export const MIN_DAYS = 14;
/** Answers needed in different scans before "Earned". */
const MIN_SCANS = 2;
/** Extra wait for a late scan or Facts check before "Couldn't measure". */
const GRACE_DAYS = 7;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function matchesTarget(q: { slot?: string; question: string }, t: MoveTarget): boolean {
  return (q.slot && q.slot === t.key) || q.question === t.key || norm(q.question) === norm(t.question);
}

function samePage(a: string, b: string): boolean {
  try {
    const x = new URL(a);
    const y = new URL(b);
    return x.hostname.replace(/^www\./, "") === y.hostname.replace(/^www\./, "") && (x.pathname.replace(/\/+$/, "") || "/") === (y.pathname.replace(/\/+$/, "") || "/");
  } catch {
    return false;
  }
}

function tally(scans: DashboardScanSummary[], targets: MoveTarget[], page?: string | null) {
  let named = 0;
  let runs = 0;
  let cited = 0;
  const asked = new Set<string>();
  const namedIn = new Set<string>();
  for (const s of scans) {
    for (const q of s.questions ?? []) {
      if (!targets.some((t) => matchesTarget(q, t))) continue;
      runs += 1;
      asked.add(s.id);
      if (namesYou(s, q)) {
        named += 1;
        namedIn.add(s.id);
      }
      if (page && (q.citations ?? []).some((c) => c?.url && samePage(c.url, page))) cited += 1;
    }
  }
  return { named, runs, cited, scans: asked.size, namedScans: namedIn.size };
}

export function makeBet(type: MoveType, targets: MoveTarget[], history: DashboardScanSummary[], now = Date.now(), ais?: AnswerAi[]): MoveBet {
  const before = mergeAis(history, ais).filter((s) => Date.parse(s.createdAt) <= now).slice(0, 3);
  const { named, runs } = tally(before, targets);
  const rate = runs ? named / runs : 0;
  const bar = runs ? Math.min(1, Math.max(rate * 1.25, rate + 0.15)) : 1 / 3;
  const windowDays = WINDOW_DAYS[type];
  return {
    targets,
    ...(ais?.length ? { ais } : {}),
    before: { named, runs },
    windowDays,
    bar: Math.round(bar * 1000) / 1000,
    startedAt: new Date(now).toISOString(),
    dueAt: new Date(now + windowDays * DAY).toISOString(),
  };
}

/** The same bar, in plain words, before the work starts. A goal, never a promise. */
export function goalLine(bet: Pick<MoveBet, "before" | "bar" | "windowDays">): string {
  const { named, runs } = bet.before;
  if (!runs) return `Goal: AI names you in at least 1 of 3 answers within ${bet.windowDays} days.`;
  if (named === runs) return `AI already names you in ${runs} of ${runs} answers here. Goal: keep it that way.`;
  return `Today AI names you in ${named} of ${runs} answers. Goal: at least ${Math.min(runs, Math.max(named + 1, Math.ceil(bet.bar * runs - 1e-6)))} of ${runs} within ${bet.windowDays} days.`;
}

export interface Judgement {
  result: MoveResult;
  /** null = still measuring */
  verdict: Verdict | null;
  /** Under 14 days: too early to say anything. */
  tooEarly: boolean;
  daysIn: number;
}

export function judge(bet: MoveBet, history: DashboardScanSummary[], page: string | null, now = Date.now()): Judgement {
  const start = Date.parse(bet.startedAt);
  const after = mergeAis(history, bet.ais).filter((s) => Date.parse(s.createdAt) > start);
  const t = tally(after, bet.targets, page);
  const result: MoveResult = {
    after: { named: t.named, runs: t.runs },
    before: bet.before,
    citedPage: t.cited,
    measuredAt: new Date(now).toISOString(),
  };
  const daysIn = Math.floor((now - start) / DAY);
  const rate = t.runs ? t.named / t.runs : 0;
  const beforeRate = bet.before.runs ? bet.before.named / bet.before.runs : 0;
  const due = Date.parse(bet.dueAt);
  const earned = t.namedScans >= MIN_SCANS && rate >= bet.bar && rate > beforeRate;

  let verdict: Verdict | null = null;
  if (daysIn >= MIN_DAYS && earned) verdict = "worked";
  else if (now >= due) {
    if (t.scans < MIN_SCANS) verdict = now >= due + GRACE_DAYS * DAY ? "couldnt_measure" : null;
    /* "Dropped" only on a 28+ day window (Trakkr v4): a short fix window
       is too noisy to call a fall */
    else if (bet.windowDays >= 28 && bet.before.runs > 0 && rate <= beforeRate - 0.15) verdict = "coincided_drop";
    else verdict = "not_yet";
  }
  return { result, verdict, tooEarly: daysIn < MIN_DAYS, daysIn };
}

/** A wrong-fact move: is the fact right now? Reads the newest Facts check,
    and only answers given a week or more after the fix. */
export function judgeFact(bet: MoveBet, claim: FactIssue, check: FactCheck | null, now = Date.now()): Judgement {
  const start = Date.parse(bet.startedAt);
  const due = Date.parse(bet.dueAt);
  const daysIn = Math.floor((now - start) / DAY);
  const asked = !check || check.error ? [] : (check.asked ?? []);
  const fresh = asked.some((a) => norm(a.question) === norm(claim.question) && Date.parse(a.at) >= start + 7 * DAY);
  const fact = !fresh ? null : check!.issues.some((i) => i.topic === claim.topic) ? ("wrong" as const) : ("right" as const);

  let verdict: Verdict | null = null;
  if (daysIn >= MIN_DAYS && fact === "right") verdict = "worked";
  else if (now >= due && fact === "wrong") verdict = "not_yet";
  else if (now >= due + GRACE_DAYS * DAY) verdict = "couldnt_measure";
  return {
    result: { after: { named: 0, runs: 0 }, before: bet.before, citedPage: 0, measuredAt: new Date(now).toISOString(), fact },
    verdict,
    tooEarly: daysIn < MIN_DAYS,
    daysIn,
  };
}
