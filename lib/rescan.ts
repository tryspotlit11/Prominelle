/* ── Weekly rescan ───────────────────────────────────────────────────────
   Candidates are driven by clients.tracking_enabled, not "any domain we
   ever scanned". Three things the earlier version got wrong:

     · no opt-in    — it would rescan and email people who never asked
     · no plan gate — tracking is a Pro feature (lib/plans.ts)
     · no batch cap — a serial loop under maxDuration=300 at ~30-60s per
                      scan completes ~5-8 domains, then the function is
                      killed and the rest are silently skipped forever

   The cap plus oldest-first ordering turns that into a drain queue: each
   weekly run takes the most stale clients, so nothing is starved.
   ───────────────────────────────────────────────────────────────────── */

import { createAdminClient } from "@/lib/supabase/admin";
import { getPlan, type PlanId } from "@/lib/plans";

/** Per-invocation cap. Starting a rescan only starts background jobs
    (lib/scan-jobs.ts), a few seconds each, so a run can start many. */
export const RESCAN_BATCH_SIZE = 25;

/** How stale a client must be before it is eligible again: weekly on Pro,
    daily on Growth (lib/plans.ts cadence). The daily cutoff is 20 hours,
    so a check stamped at 06:00 is due again at the next 06:00 run. */
const RESCAN_INTERVAL_DAYS = 7;
const DAILY_INTERVAL_MS = 20 * 60 * 60 * 1000;

function intervalMs(plan: PlanId): number {
  return getPlan(plan).cadence === "daily" ? DAILY_INTERVAL_MS : RESCAN_INTERVAL_DAYS * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000;
}

/* Free accounts (founder decision, 24 Oct): weekly tracking is paid only,
   so a free account gets its first scan and no re-checks. Was one tracked
   brand on Free (29 Sep). Set above 0 to bring free tracking back; the
   inactivity rule below still applies then. */
const FREE_TRACKED_BRANDS = 0;
const FREE_INACTIVE_DAYS = 30;

export interface RescanCandidate {
  clientId: string;
  userId: string;
  domain: string;
  email: string;
  planId: PlanId;
  lastRescanAt: string | null;
}

export async function getRescanCandidates(
  limit: number = RESCAN_BATCH_SIZE,
): Promise<RescanCandidate[]> {
  const supabase = createAdminClient();

  /* fetch on the shortest interval (daily); the plan gate below drops
     weekly brands that are not due yet */
  const cutoff = new Date(Date.now() - DAILY_INTERVAL_MS).toISOString();

  /* Oldest-first so a long queue drains instead of starving the tail.
     `last_rescan_at is null` sorts first under nullsFirst, which is what
     we want: a client that has never been rescanned is the most stale. */
  const { data, error } = await supabase
    .from("clients")
    .select("id, owner_id, domain, last_rescan_at")
    .eq("tracking_enabled", true)
    .eq("status", "active")
    .or(`last_rescan_at.is.null,last_rescan_at.lt.${cutoff}`)
    .order("last_rescan_at", { ascending: true, nullsFirst: true })
    .limit(limit * 8); // over-fetch; plan gate below removes some

  if (error || !data || data.length === 0) return [];

  const userIds = [...new Set(data.map(c => c.owner_id))];

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, email, plan")
    .in("id", userIds);

  const byId = new Map<string, { email: string | null; plan: PlanId }>();
  for (const p of profiles ?? []) {
    byId.set(p.id, {
      email: p.email ?? null,
      plan: (p.plan as PlanId) || "free",
    });
  }

  const candidates: RescanCandidate[] = [];

  const freeTaken = new Map<string, number>();
  const activeCache = new Map<string, boolean>();
  const inactiveBefore = Date.now() - FREE_INACTIVE_DAYS * 24 * 60 * 60 * 1000;

  for (const c of data) {
    if (candidates.length >= limit) break;

    const profile = byId.get(c.owner_id);
    if (!profile?.email) continue;
    if (c.last_rescan_at && Date.now() - Date.parse(c.last_rescan_at) < intervalMs(profile.plan)) continue;

    if (profile.plan === "free") {
      const taken = freeTaken.get(c.owner_id) ?? 0;
      if (taken >= FREE_TRACKED_BRANDS) continue;

      if (!activeCache.has(c.owner_id)) {
        const { data: u } = await supabase.auth.admin.getUserById(c.owner_id);
        const last = u?.user?.last_sign_in_at ? Date.parse(u.user.last_sign_in_at) : 0;
        activeCache.set(c.owner_id, last >= inactiveBefore);
      }
      if (!activeCache.get(c.owner_id)) continue;

      freeTaken.set(c.owner_id, taken + 1);
    }

    candidates.push({
      clientId: c.id,
      userId: c.owner_id,
      domain: c.domain,
      email: profile.email,
      planId: profile.plan,
      lastRescanAt: c.last_rescan_at,
    });
  }

  return candidates;
}

export type RescanStatus = "scanned" | "scanned_emailed" | "error" | "skipped";

export async function recordRescanRun(entry: {
  clientId: string;
  userId: string;
  scanId?: string | null;
  status: RescanStatus;
  scoreDelta?: number | null;
  error?: string | null;
}): Promise<void> {
  const supabase = createAdminClient();

  await supabase.from("rescan_runs").insert({
    client_id: entry.clientId,
    user_id: entry.userId,
    scan_id: entry.scanId ?? null,
    status: entry.status,
    score_delta: entry.scoreDelta ?? null,
    error: entry.error ?? null,
  });

  /* Stamped on failure — otherwise a permanently broken domain is retried
     first on every run and blocks the rest of the queue. A finished rescan
     keeps the stamp the cron set when it started it: stamping again at
     finish (often the next run) would push a daily brand to every other
     day. */
  if (entry.status === "error" || entry.status === "skipped") {
    await supabase
      .from("clients")
      .update({ last_rescan_at: new Date().toISOString() })
      .eq("id", entry.clientId);
  }
}

export interface RescanRun {
  id: string;
  clientId: string;
  scanId: string | null;
  status: RescanStatus;
  scoreDelta: number | null;
  error: string | null;
  createdAt: string;
}

export async function listRescanRuns(
  userId: string,
  clientId?: string,
  limit = 20,
): Promise<RescanRun[]> {
  const supabase = createAdminClient();

  let query = supabase
    .from("rescan_runs")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (clientId) query = query.eq("client_id", clientId);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map(r => ({
    id: r.id,
    clientId: r.client_id,
    scanId: r.scan_id,
    status: r.status as RescanStatus,
    scoreDelta: r.score_delta,
    error: r.error,
    createdAt: r.created_at,
  }));
}

/** Next run date for display: last rescan + interval, or "next cron run". */
export function nextRescanDate(lastRescanAt: string | null, plan: PlanId = "pro"): Date | null {
  if (!lastRescanAt) return null;
  const d = new Date(lastRescanAt);
  d.setDate(d.getDate() + (getPlan(plan).cadence === "daily" ? 1 : RESCAN_INTERVAL_DAYS));
  return d;
}
