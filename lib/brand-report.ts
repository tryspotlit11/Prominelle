/* ── Brand report ────────────────────────────────────────────────────────
   The one loader behind every Brand report page (Overview, Prompts,
   Citations, Competitors). Loads, then hands off to lib/report-metrics.ts.

   A report is always about ONE brand — Otterly and Trakkr both scope every
   report page to a single brand, because mixing brands turns numbers into
   noise ("12 of 40 answers name you" — which "you"?).

   · A brand is selected in the switcher → that brand.
   · Nothing selected → the most recently scanned brand; the switcher
     shows that brand too (lib/focus-brand.ts), so the user is never misled.
   ───────────────────────────────────────────────────────────────────── */

import { getCurrentUser } from "@/lib/auth";
import { listClientsShared } from "@/lib/clients";
import { nextRescanDate } from "@/lib/rescan";
import { getPlanId } from "@/lib/entitlements";
import { canAccess } from "@/lib/plans";
import { getScanRepeatStats, listDashboardScans, type DashboardScanSummary } from "@/lib/store";
import { buildReport, parseFilters, type ReportModel } from "@/lib/report-metrics";
import type { RepeatStats } from "@/lib/variants";
import type { TrackedRival } from "@/lib/scan-setup";

/* How fresh the report is (RadarKit's "Next update" pill): when the brand
   was last checked, and when weekly tracking checks it next. */
export interface Freshness {
  lastChecked: string;
  tracking: boolean;
  /** ISO date of the next weekly check, null when tracking is off or due now. */
  nextCheck: string | null;
}

export interface BrandReport {
  model: ReportModel;
  /** Every saved scan of this brand, newest first (ignores filters). */
  history: DashboardScanSummary[];
  latestId: string;
  category: string;
  /** Same question asked several times in the latest scan, by question key. */
  repeat: Record<string, RepeatStats>;
  focusedFromAll: boolean;
  brandCount: number;
  freshness: Freshness;
  /** The brand row: its id and stored competitor list (Competitors → Manage). */
  client: { id: string; competitors: TrackedRival[] } | null;
}

type Params = Record<string, string | string[] | undefined>;

export async function loadBrandReport(params?: Params): Promise<BrandReport | null> {
  const scans = await listDashboardScans();
  if (scans.length === 0) return null;

  const domain = scans[0].domain;
  const history = scans.filter((s) => s.domain === domain);
  const brandCount = new Set(scans.map((s) => s.domain)).size;
  const latest = history[0];

  /* the brand list is already in flight from the layout; fetch it beside the scan */
  const [repeatStats, clients, canTrack] = await Promise.all([
    getScanRepeatStats(latest.id),
    getCurrentUser().then((u) => (u ? listClientsShared(u.id).catch(() => []) : [])),
    /* free plans get no weekly re-scans (lib/rescan.ts), whatever the brand row says */
    getCurrentUser().then((u) => (u ? getPlanId(u.id).then((p) => canAccess(p, "tracking")).catch(() => false) : false)),
  ]);
  const client = clients.find((c) => c.domain === domain);
  const tracking = canTrack && Boolean(client?.trackingEnabled);
  const next = tracking ? nextRescanDate(client?.lastRescanAt ?? latest.createdAt) : null;
  const freshness: Freshness = {
    lastChecked: latest.createdAt,
    tracking,
    nextCheck: next && next.getTime() > Date.now() ? next.toISOString() : null,
  };

  const repeat: Record<string, RepeatStats> = {};
  for (const q of latest.questions ?? []) {
    const stats = q.slot ? repeatStats?.[q.slot] : undefined;
    if (stats && stats.runCount > 0) repeat[q.slot || q.question] = stats;
  }

  return {
    /* the brand's stored competitor list re-labels every scan on read */
    model: buildReport(history, parseFilters(params), Date.now(), client?.competitors ?? []),
    history,
    latestId: latest.id,
    category: latest.category,
    repeat,
    focusedFromAll: brandCount > 1,
    brandCount,
    freshness,
    client: client ? { id: client.id, competitors: client.competitors } : null,
  };
}
