/* ── Clients (subjects) ──────────────────────────────────────────────────
   A client is a brand someone tracks. This is the "subject" half of the
   split that makes agency mode possible: scans.user_id is the identity
   that ran the scan; clients is whose brand it is. One identity, many
   subjects.
   ───────────────────────────────────────────────────────────────────── */

import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleanRivals, type SetupBrand, type TrackedRival } from "@/lib/scan-setup";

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
  /** The competitors this brand is tracked against (migration 021). */
  competitors: TrackedRival[];
  /** The brand as confirmed in the scan flow; rescans reuse it. */
  brand: SetupBrand | null;
  /** Questions added between scans (Prompt research, migration 027). */
  extraPrompts: ExtraPrompt[];
  /** Countries checked besides the main one, lowercase ISO-2 (migration 029). */
  extraCountries: string[];
}

export interface ExtraPrompt {
  question: string;
  /** Report topic: Discovery, Comparison, Alternatives, Use case, Problem, Pricing … */
  topic: string;
  addedAt: string;
  /** The slot it had before it was stopped, so its history continues. */
  slot?: string;
}

function toExtra(raw: unknown): ExtraPrompt[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((p): p is Record<string, unknown> => Boolean(p) && typeof p === "object" && typeof (p as { question?: unknown }).question === "string")
    .map((p) => ({ question: String(p.question).slice(0, 200), topic: String(p.topic ?? "Your questions").slice(0, 30), addedAt: String(p.addedAt ?? ""), ...(typeof p.slot === "string" ? { slot: p.slot.slice(0, 40) } : {}) }))
    .slice(0, 25);
}

/** Replace the questions waiting for the next scan (lib/tracking.ts decides them). */
export async function saveExtraPrompts(client: Client, next: ExtraPrompt[]): Promise<void> {
  const { error } = await createAdminClient().from("clients").update({ extra_prompts: next }).eq("id", client.id).eq("owner_id", client.ownerId);
  if (error) throw new Error("Couldn't save the question. Try again.");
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
    competitors: cleanRivals(row.competitors),
    brand: row.brand && typeof row.brand === "object" ? (row.brand as SetupBrand) : null,
    extraPrompts: toExtra(row.extra_prompts),
    extraCountries: Array.isArray(row.extra_countries)
      ? (row.extra_countries as unknown[]).filter((c): c is string => typeof c === "string" && /^[a-z]{2}$/.test(c)).slice(0, 5)
      : [],
  };
}

/** Replace the extra countries of a brand (Growth). */
export async function saveExtraCountries(client: Client, countries: string[]): Promise<void> {
  const { error } = await createAdminClient()
    .from("clients")
    .update({ extra_countries: countries })
    .eq("id", client.id)
    .eq("owner_id", client.ownerId);
  if (error) throw new Error("Couldn't save the countries. Try again.");
}

/** The brand (owner + domain) a scan or rescan belongs to, or null. */
export async function findClient(ownerId: string, domain: string): Promise<Client | null> {
  const { data } = await createAdminClient()
    .from("clients")
    .select("*")
    .eq("owner_id", ownerId)
    .eq("domain", domain)
    .maybeSingle();
  return data ? toClient(data) : null;
}

/** Replace a brand's tracked competitors. With keepAliases, a competitor
    that comes back without aliases or a site keeps the ones stored (the
    scan flow knows names and sites, never aliases). */
export async function saveClientCompetitors(
  clientId: string,
  ownerId: string,
  list: TrackedRival[],
  opts: { keepAliases?: boolean } = {},
): Promise<TrackedRival[] | null> {
  const db = createAdminClient();
  let next = cleanRivals(list);
  if (opts.keepAliases) {
    const { data } = await db.from("clients").select("competitors").eq("id", clientId).eq("owner_id", ownerId).maybeSingle();
    const before = new Map(cleanRivals(data?.competitors).map((r) => [r.name.toLowerCase(), r]));
    next = next.map((r) => {
      const old = before.get(r.name.toLowerCase());
      return {
        ...r,
        ...(!r.domain && old?.domain ? { domain: old.domain } : {}),
        ...(!r.aliases?.length && old?.aliases?.length ? { aliases: old.aliases } : {}),
      };
    });
  }
  const { data, error } = await db
    .from("clients")
    .update({ competitors: next })
    .eq("id", clientId)
    .eq("owner_id", ownerId)
    .select("competitors")
    .maybeSingle();
  if (error || !data) {
    console.warn("[clients] saving competitors failed:", error?.message);
    return null;
  }
  return cleanRivals(data.competitors);
}

/** Remember the brand as confirmed in the scan flow; rescans reuse it. */
export async function saveClientBrand(clientId: string, ownerId: string, brand: SetupBrand): Promise<void> {
  const { error } = await createAdminClient()
    .from("clients")
    .update({ brand })
    .eq("id", clientId)
    .eq("owner_id", ownerId);
  if (error) console.warn("[clients] saving brand failed:", error.message);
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

/* Read-path twin of listClients for pages: the layout, the focus brand and
   the report loader all list the same brands in one request, so they share
   one query. Writes keep using listClients (never stale). */
export const listClientsShared = cache((ownerId: string) => listClients(ownerId));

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

export async function deleteClient(id: string, ownerId: string): Promise<"deleted" | "missing" | "busy"> {
  const { data, error } = await createAdminClient().rpc("delete_tracked_brand", {
    p_owner_id: ownerId,
    p_client_id: id,
  });
  if (error || !["deleted", "missing", "busy"].includes(data)) throw new Error("Could not delete brand.");
  return data;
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
  opts?: { includeArchived?: boolean },
): Promise<ClientPortfolioRow[]> {
  const supabase = createAdminClient();
  const clients = await listClients(ownerId, opts);
  if (clients.length === 0) return [];

  const clientIds = clients.map(c => c.id);

  const scansRes = await supabase
    .from("scans")
    .select("id, client_id, score, rank, delta, created_at")
    .in("client_id", clientIds)
    .order("created_at", { ascending: false });

  // Latest scan per client.
  const latest = new Map<string, Record<string, unknown>>();
  for (const s of scansRes.data ?? []) {
    if (s.client_id && !latest.has(s.client_id)) latest.set(s.client_id, s);
  }


  const now = Date.now();

  const rows: ClientPortfolioRow[] = clients.map(c => {
    const scan = latest.get(c.id);
    const delta = scan?.delta as
      | { scoreDelta?: number; summary?: { lost?: number } }
      | null
      | undefined;

    const lastScanAt = (scan?.created_at as string) ?? null;
    const lostSources = delta?.summary?.lost ?? 0;
    const scoreDelta = delta?.scoreDelta ?? null;

    const staleDays = lastScanAt
      ? (now - new Date(lastScanAt).getTime()) / 86_400_000
      : Infinity;

    /* Attention = lost citations first, then score drops, then staleness.
       Weights are deliberately coarse; this ranks a worklist, it does not
       score anything. */
    let attention = 0;
    attention += lostSources * 10;
    attention += scoreDelta != null && scoreDelta < 0 ? -scoreDelta * 2 : 0;
    attention += staleDays > STALE_DAYS ? 15 : 0;
    if (!lastScanAt) attention += 20;

    return {
      ...c,
      score: (scan?.score as number) ?? null,
      scoreDelta,
      rank: (scan?.rank as number) ?? null,
      lastScanAt,
      lastScanId: (scan?.id as string) ?? null,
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
