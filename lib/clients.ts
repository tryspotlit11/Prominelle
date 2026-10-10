/* ── Clients (subjects) ──────────────────────────────────────────────────
   A client is a brand someone tracks. This is the "subject" half of the
   split that makes agency mode possible: scans.user_id is the identity
   that ran the scan; clients is whose brand it is. One identity, many
   subjects.
   ───────────────────────────────────────────────────────────────────── */

import { createAdminClient } from "@/lib/supabase/admin";

export type ClientStatus = "active" | "paused" | "archived";

export interface Client {
  id: string;
  ownerId: string;
  domain: string;
  displayName: string | null;
  brandName: string | null;
  status: ClientStatus;
  trackingEnabled: boolean;
  lastRescanAt: string | null;
  createdAt: string;
  updatedAt: string;
}

function toClient(row: Record<string, unknown>): Client {
  return {
    id: row.id as string,
    ownerId: row.owner_id as string,
    domain: row.domain as string,
    displayName: (row.display_name as string) || null,
    brandName: (row.brand_name as string) || null,
    status: row.status as ClientStatus,
    trackingEnabled: Boolean(row.tracking_enabled),
    lastRescanAt: (row.last_rescan_at as string) || null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function listClients(
  ownerId: string,
  opts?: { includeArchived?: boolean },
): Promise<Client[]> {
  const supabase = createAdminClient();
  let query = supabase
    .from("clients")
    .select("*")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: true });

  if (!opts?.includeArchived) query = query.neq("status", "archived");

  const { data, error } = await query;
  if (error || !data) return [];
  return data.map(toClient);
}

export async function getClient(
  id: string,
  ownerId: string,
): Promise<Client | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .eq("owner_id", ownerId)
    .single();

  if (error || !data) return null;
  return toClient(data);
}

/** Idempotent: returns the existing client for (owner, domain) or creates it.
    Called on every authenticated scan so a subject always exists. */
export async function ensureClient(
  ownerId: string,
  domain: string,
  brandName?: string,
): Promise<Client | null> {
  const supabase = createAdminClient();

  const { data: existing } = await supabase
    .from("clients")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("domain", domain)
    .single();

  if (existing) {
    // Un-archive if they scanned it again, and fill a missing brand name.
    if (existing.status === "archived" || (brandName && !existing.brand_name)) {
      const { data: updated } = await supabase
        .from("clients")
        .update({
          status: existing.status === "archived" ? "active" : existing.status,
          brand_name: existing.brand_name || brandName || null,
        })
        .eq("id", existing.id)
        .select()
        .single();
      return updated ? toClient(updated) : toClient(existing);
    }
    return toClient(existing);
  }

  /* A person's first brand is tracked weekly from the start — the free
     plan's one tracked brand — so the dashboard shows movement without
     anyone having to find a settings switch. Later brands start off. */
  const { count: tracked } = await supabase
    .from("clients")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", ownerId)
    .eq("tracking_enabled", true);

  const { data, error } = await supabase
    .from("clients")
    .insert({
      owner_id: ownerId,
      domain,
      brand_name: brandName ?? null,
      tracking_enabled: (tracked ?? 0) === 0,
    })
    .select()
    .single();

  if (error || !data) {
    console.warn("[clients] ensureClient failed:", error?.message);
    return null;
  }
  return toClient(data);
}

export async function updateClient(
  id: string,
  ownerId: string,
  patch: Partial<{
    displayName: string | null;
    status: ClientStatus;
    trackingEnabled: boolean;
    lastRescanAt: string;
  }>,
): Promise<Client | null> {
  const supabase = createAdminClient();

  const row: Record<string, unknown> = {};
  if (patch.displayName !== undefined) row.display_name = patch.displayName;
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.trackingEnabled !== undefined) {
    row.tracking_enabled = patch.trackingEnabled;
  }
  if (patch.lastRescanAt !== undefined) row.last_rescan_at = patch.lastRescanAt;

  if (Object.keys(row).length === 0) return getClient(id, ownerId);

  const { data, error } = await supabase
    .from("clients")
    .update(row)
    .eq("id", id)
    .eq("owner_id", ownerId)
    .select()
    .single();

  if (error || !data) return null;
  return toClient(data);
}

export interface ClientPortfolioRow extends Client {
  score: number | null;
  scoreDelta: number | null;
  rank: number | null;
  lastScanAt: string | null;
  lastScanId: string | null;
  openFixes: number;
  lostSources: number;
  /** Higher = needs attention sooner. Drives the default sort. */
  attention: number;
}

const STALE_DAYS = 14;

/**
 * The agency portfolio read-model.
 *
 * Sorted by "needs attention", not by score — the table answers
 * "where do I spend today", not "who is winning".
 */
export async function getClientPortfolio(
  ownerId: string,
): Promise<ClientPortfolioRow[]> {
  const supabase = createAdminClient();
  const clients = await listClients(ownerId);
  if (clients.length === 0) return [];

  const clientIds = clients.map(c => c.id);

  const [scansRes, fixesRes] = await Promise.all([
    supabase
      .from("scans")
      .select("id, client_id, score, rank, delta, created_at")
      .in("client_id", clientIds)
      .order("created_at", { ascending: false }),
    supabase
      .from("recommendations")
      .select("id, domain, status")
      .eq("user_id", ownerId)
      .in("status", ["suggested", "todo"]),
  ]);

  // Latest scan per client.
  const latest = new Map<string, Record<string, unknown>>();
  for (const s of scansRes.data ?? []) {
    if (s.client_id && !latest.has(s.client_id)) latest.set(s.client_id, s);
  }

  const openByDomain = new Map<string, number>();
  for (const r of fixesRes.data ?? []) {
    openByDomain.set(r.domain, (openByDomain.get(r.domain) ?? 0) + 1);
  }

  const now = Date.now();

  const rows: ClientPortfolioRow[] = clients.map(c => {
    const scan = latest.get(c.id);
    const delta = scan?.delta as
      | { scoreDelta?: number; summary?: { lost?: number } }
      | null
      | undefined;

    const lastScanAt = (scan?.created_at as string) ?? null;
    const openFixes = openByDomain.get(c.domain) ?? 0;
    const lostSources = delta?.summary?.lost ?? 0;
    const scoreDelta = delta?.scoreDelta ?? null;

    const staleDays = lastScanAt
      ? (now - new Date(lastScanAt).getTime()) / 86_400_000
      : Infinity;

    /* Attention = lost citations first, then staleness, then open work.
       Weights are deliberately coarse; this ranks a worklist, it does not
       score anything. */
    let attention = 0;
    attention += lostSources * 10;
    attention += scoreDelta != null && scoreDelta < 0 ? -scoreDelta * 2 : 0;
    attention += staleDays > STALE_DAYS ? 15 : 0;
    attention += Math.min(openFixes, 5) * 2;
    if (!lastScanAt) attention += 20;

    return {
      ...c,
      score: (scan?.score as number) ?? null,
      scoreDelta,
      rank: (scan?.rank as number) ?? null,
      lastScanAt,
      lastScanId: (scan?.id as string) ?? null,
      openFixes,
      lostSources,
      attention,
    };
  });

  return rows.sort((a, b) => b.attention - a.attention);
}

export async function countActiveClients(ownerId: string): Promise<number> {
  const supabase = createAdminClient();
  const { count } = await supabase
    .from("clients")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", ownerId)
    .neq("status", "archived");
  return count ?? 0;
}
