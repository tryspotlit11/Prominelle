/* ── Receipts: the frozen bet and its verdict ─────────────────────────
   Trakkr's measured-results loop, on our metric: "named in X of N real
   ChatGPT answers" for the move's own questions.

   At Start the bet is frozen: the target questions, the baseline (the last
   three scans before the start), a window by move type, and the bar
   (the higher of baseline × 1.25 and baseline + 15 points; a third of
   answers when there is no baseline). The weekly scans fill the after side.

   Verdicts (shown as Earned · No change · Dropped · Couldn't measure,
   Trakkr v4 wording; we write "coincided", never "caused"):
     worked           named-rate after ≥ bar (from day 14, on 2+ answers):
                      at least 25% more AND 15 points up, so +1 answer of
                      noise is never a win
     not_yet          window over, below the bar
     coincided_drop   window over (28+ days), 15+ points below the baseline
     couldnt_measure  fewer than 2 answers after the start (never a loss)
   Pure: reads saved scans only.
   ───────────────────────────────────────────────────────────────────── */

import type { DashboardScanSummary } from "@/lib/store";
import { WINDOW_DAYS, type MoveBet, type MoveResult, type MoveTarget, type MoveType, type Verdict } from "./types";

const DAY = 86_400_000;
export const MIN_DAYS = 14;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function matches(q: { slot?: string; question: string }, t: MoveTarget): boolean {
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
  for (const s of scans) {
    for (const q of s.questions ?? []) {
      if (!targets.some((t) => matches(q, t))) continue;
      runs += 1;
      if (q.mentioned) named += 1;
      if (page && (q.citations ?? []).some((c) => c?.url && samePage(c.url, page))) cited += 1;
    }
  }
  return { named, runs, cited };
}

export function makeBet(type: MoveType, targets: MoveTarget[], history: DashboardScanSummary[], now = Date.now()): MoveBet {
  const before = history.filter((s) => Date.parse(s.createdAt) <= now).slice(0, 3);
  const { named, runs } = tally(before, targets);
  const rate = runs ? named / runs : 0;
  const bar = runs ? Math.min(1, Math.max(rate * 1.25, rate + 0.15)) : 1 / 3;
  const windowDays = WINDOW_DAYS[type];
  return {
    targets,
    before: { named, runs },
    windowDays,
    bar: Math.round(bar * 1000) / 1000,
    startedAt: new Date(now).toISOString(),
    dueAt: new Date(now + windowDays * DAY).toISOString(),
  };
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
  const after = history.filter((s) => Date.parse(s.createdAt) > start);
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
  const due = now >= Date.parse(bet.dueAt);

  let verdict: Verdict | null = null;
  if (daysIn >= MIN_DAYS && t.runs >= 2 && rate >= bet.bar) verdict = "worked";
  else if (due) {
    if (t.runs < 2) verdict = "couldnt_measure";
    else if (rate >= bet.bar) verdict = "worked";
    /* "Dropped" only on a 28+ day window (Trakkr v4): a short fix window
       is too noisy to call a fall */
    else if (bet.windowDays >= 28 && bet.before.runs > 0 && rate <= beforeRate - 0.15) verdict = "coincided_drop";
    else verdict = "not_yet";
  }
  return { result, verdict, tooEarly: daysIn < MIN_DAYS, daysIn };
}
