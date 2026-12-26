/* ── Fix Library: what actually worked, across every Prominelle brand ─────
   Every verdict is kept. Per move type: how many were measured, how many
   worked, and the median days to a "worked". Shown on This week (only
   with enough verdicts to mean something) and used to re-rank moves:
   the evidence-based starting weight blends toward the real earned rate
   as verdicts come in (8 verdicts' worth of prior, so one lucky move
   can't flip the order). Anonymous: no brand or owner leaves this file. */

import { BASE_LEVER } from "./rules";
import { listVerdicts } from "./store";
import type { MoveType } from "./types";

export interface LibraryRow {
  type: MoveType;
  measured: number;
  worked: number;
  /** worked ÷ measured, 0–1 ("Couldn't measure" is not counted). */
  rate: number | null;
  medianDays: number | null;
}

export const LIBRARY_MIN = 5;
const PRIOR = 8;

export async function loadLibrary(): Promise<LibraryRow[]> {
  const rows = await listVerdicts().catch(() => []);
  const types = Object.keys(BASE_LEVER) as MoveType[];
  return types.map((type) => {
    const mine = rows.filter((r) => r.type === type && r.verdict !== "couldnt_measure");
    const worked = mine.filter((r) => r.verdict === "worked");
    const days = worked
      .map((r) => (r.startedAt && r.measuredAt ? (Date.parse(r.measuredAt) - Date.parse(r.startedAt)) / 86_400_000 : null))
      .filter((d): d is number => d !== null)
      .sort((a, b) => a - b);
    return {
      type,
      measured: mine.length,
      worked: worked.length,
      rate: mine.length ? worked.length / mine.length : null,
      medianDays: days.length ? Math.round(days[Math.floor(days.length / 2)]) : null,
    };
  });
}

/** Lever weights for the rules, blended with real outcomes. */
export function leversFrom(library: LibraryRow[]): Partial<Record<MoveType, number>> {
  const out: Partial<Record<MoveType, number>> = {};
  for (const r of library) {
    if (r.measured === 0 || r.rate === null) continue;
    out[r.type] = (BASE_LEVER[r.type] * PRIOR + r.rate * r.measured) / (PRIOR + r.measured);
  }
  return out;
}
