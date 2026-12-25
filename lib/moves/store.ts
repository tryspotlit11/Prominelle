/* ── Moves storage (table `moves`, migration 025) ──────────────────────
   Server only, service role, every query scoped to one owner. Also the
   brand facts (clients.facts) and the Business Hub log (hub_logs). */

import { createAdminClient } from "@/lib/supabase/admin";
import { linkScanSources } from "@/lib/source-links";
import type { DashboardScanSummary, ScanView } from "@/lib/store";
import type { Client } from "@/lib/clients";
import type { BrandFacts, FactCheck, Move, MoveCandidate, MoveStatus } from "./types";

function toMove(r: Record<string, unknown>): Move {
  return {
    id: r.id as string,
    ownerId: r.owner_id as string,
    clientId: (r.client_id as string) || null,
    domain: r.domain as string,
    key: r.key as string,
    type: r.type as Move["type"],
    status: r.status as MoveStatus,
    title: r.title as string,
    why: (r.why as string) || "",
    score: Number(r.score) || 0,
    effortMin: Number(r.effort_min) || 15,
    evidence: (r.evidence as Move["evidence"]) ?? { targets: [], rivals: [], facts: [] },
    draft: (r.draft as Move["draft"]) ?? null,
    outreach: (r.outreach as Move["outreach"]) ?? null,
    bet: (r.bet as Move["bet"]) ?? null,
    check: (r.check_result as Move["check"]) ?? null,
    verdict: (r.verdict as Move["verdict"]) ?? null,
    result: (r.result as Move["result"]) ?? null,
    liveUrl: (r.live_url as string) || null,
    dismissReason: (r.dismiss_reason as string) || null,
    pickedWeek: (r.picked_week as string) || null,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
    startedAt: (r.started_at as string) || null,
    measuredAt: (r.measured_at as string) || null,
  };
}

export async function listMoves(ownerId: string, domain?: string): Promise<Move[]> {
  let query = createAdminClient().from("moves").select("*").eq("owner_id", ownerId).order("score", { ascending: false }).limit(300);
  if (domain) query = query.eq("domain", domain);
  const { data, error } = await query;
  if (error) throw new Error(`Could not load moves: ${error.message}`);
  return (data ?? []).map(toMove);
}

export async function getMove(id: string, ownerId: string): Promise<Move | null> {
  const { data } = await createAdminClient().from("moves").select("*").eq("id", id).eq("owner_id", ownerId).maybeSingle();
  return data ? toMove(data) : null;
}

/** Moves being measured, across every owner (the daily cron). */
export async function listOpenMoves(limit = 200): Promise<Move[]> {
  const { data } = await createAdminClient()
    .from("moves")
    .select("*")
    .in("status", ["in_progress", "measuring"])
    .order("updated_at", { ascending: true })
    .limit(limit);
  return (data ?? []).map(toMove);
}

export async function insertMoves(ownerId: string, clientId: string | null, domain: string, list: MoveCandidate[]): Promise<void> {
  if (list.length === 0) return;
  const rows = list.map((c) => ({
    owner_id: ownerId,
    client_id: clientId,
    domain,
    key: c.key,
    type: c.type,
    status: "new",
    title: c.title,
    why: c.why,
    score: c.score,
    effort_min: c.effortMin,
    evidence: c.evidence,
  }));
  /* unique (owner, domain, key): a move that already exists, even dismissed, is left alone */
  const { error } = await createAdminClient().from("moves").upsert(rows, { onConflict: "owner_id,domain,key", ignoreDuplicates: true });
  if (error) throw new Error(`Could not save moves: ${error.message}`);
}

export type MovePatch = Partial<{
  status: MoveStatus;
  title: string;
  why: string;
  score: number;
  evidence: Move["evidence"];
  draft: Move["draft"];
  outreach: Move["outreach"];
  bet: Move["bet"];
  check_result: Move["check"];
  verdict: Move["verdict"];
  result: Move["result"];
  live_url: string | null;
  dismiss_reason: string | null;
  picked_week: string | null;
  started_at: string | null;
  measured_at: string | null;
}>;

export async function claimOutreach(id: string, ownerId: string, outreach: NonNullable<Move["outreach"]>): Promise<boolean> {
  const { data, error } = await createAdminClient()
    .from("moves")
    .update({ outreach })
    .eq("id", id)
    .eq("owner_id", ownerId)
    .in("status", ["new", "in_progress"])
    .is("outreach", null)
    .select("id")
    .maybeSingle();
  if (error) throw new Error("Could not reserve the email send.");
  return Boolean(data);
}

export async function updateMove(id: string, ownerId: string, patch: MovePatch, expectedStatus?: MoveStatus): Promise<Move | null> {
  const query = createAdminClient()
    .from("moves")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("owner_id", ownerId);
  if (expectedStatus) query.eq("status", expectedStatus);
  const { data, error } = await query.select("*").maybeSingle();
  if (error) throw new Error(`Could not update move: ${error.message}`);
  return data ? toMove(data) : null;
}

/** Every verdict ever given, for the Fix Library (no owner, no domain). */
export async function listVerdicts(): Promise<{ type: Move["type"]; verdict: NonNullable<Move["verdict"]>; startedAt: string | null; measuredAt: string | null }[]> {
  const { data } = await createAdminClient()
    .from("moves")
    .select("type, verdict, started_at, measured_at, kind:evidence->>kind")
    .not("verdict", "is", null)
    .limit(5000);
  /* replies in threads are a different job from getting listed: not mixed in */
  return (data ?? []).filter((r) => r.kind !== "conversation").map((r) => ({
    type: r.type as Move["type"],
    verdict: r.verdict as NonNullable<Move["verdict"]>,
    startedAt: (r.started_at as string) || null,
    measuredAt: (r.measured_at as string) || null,
  }));
}

/* ── Scans of one brand, for one owner (no cookies: works in the cron) ── */

const SCAN_COLUMNS =
  "id, business_name, domain, category, score, broad_score, category_score, rank, total_in_category, created_at, competitors, competitor_scores, source_list, gaps, questions, delta, overall_confidence, prompt_set_frozen, views";

export async function listBrandScans(ownerId: string, domain: string, limit = 24): Promise<DashboardScanSummary[]> {
  const { data } = await createAdminClient()
    .from("scans")
    .select(SCAN_COLUMNS)
    .eq("user_id", ownerId)
    .eq("domain", domain)
    .order("created_at", { ascending: false })
    .limit(limit);
  return linkScanSources((data ?? []).map((row) => ({
    id: row.id,
    businessName: row.business_name,
    domain: row.domain || "",
    category: row.category || "",
    score: row.score || 0,
    rank: row.rank || 0,
    totalInCategory: row.total_in_category || 0,
    createdAt: row.created_at,
    broadScore: row.broad_score || 0,
    categoryScore: row.category_score || 0,
    competitors: row.competitors || [],
    competitorScores: row.competitor_scores || {},
    sourceList: row.source_list || [],
    gaps: row.gaps || [],
    questions: row.questions || [],
    delta: row.delta || undefined,
    overallConfidence: row.overall_confidence ?? 0,
    promptSetFrozen: row.prompt_set_frozen ?? false,
    ...(Array.isArray(row.views) && row.views.length ? { views: row.views as ScanView[] } : {}),
  })));
}

/* ── Brand facts (clients.facts) ──────────────────────────────────── */

export function defaultFacts(client: Pick<Client, "brand" | "brandName" | "displayName" | "domain"> | null): BrandFacts {
  const b = client?.brand;
  const what = b ? [b.brandName || client?.brandName, b.nounPhrase || b.category].filter(Boolean).join(" is ") : "";
  return {
    what: what ? `${what}.`.replace(/\.\.$/, ".") : "",
    who: b?.audience || "",
    price: "",
    differentiators: b?.attribute ? [b.attribute] : [],
    proof: "",
    sender: "",
    hubClaimed: false,
    confirmed: false,
    plans: "",
    freePlan: "",
    integrations: "",
    security: "",
    pricingUrl: "",
    check: null,
  };
}

export async function getFacts(ownerId: string, clientId: string): Promise<BrandFacts | null> {
  const { data } = await createAdminClient().from("clients").select("facts").eq("id", clientId).eq("owner_id", ownerId).maybeSingle();
  const f = data?.facts as Partial<BrandFacts> | null | undefined;
  if (!f || typeof f !== "object") return null;
  return {
    what: String(f.what ?? ""),
    who: String(f.who ?? ""),
    price: String(f.price ?? ""),
    differentiators: Array.isArray(f.differentiators) ? f.differentiators.map(String).slice(0, 3) : [],
    proof: String(f.proof ?? ""),
    sender: String(f.sender ?? ""),
    hubClaimed: Boolean(f.hubClaimed),
    confirmed: Boolean(f.confirmed),
    plans: String(f.plans ?? ""),
    freePlan: String(f.freePlan ?? ""),
    integrations: String(f.integrations ?? ""),
    security: String(f.security ?? ""),
    pricingUrl: String(f.pricingUrl ?? ""),
    notes: String(f.notes ?? ""),
    alertScan: typeof f.alertScan === "string" ? f.alertScan : null,
    ga: f.ga && typeof f.ga.property === "string" ? { property: f.ga.property, name: String(f.ga.name ?? "") } : null,
    check: f.check && typeof f.check === "object" && Array.isArray((f.check as FactCheck).issues) ? (f.check as FactCheck) : null,
    checkJob: f.checkJob && typeof f.checkJob === "object" && typeof (f.checkJob as { startedAt?: unknown }).startedAt === "string" ? (f.checkJob as BrandFacts["checkJob"]) : null,
  };
}

/** A running Facts check older than this is treated as failed. */
export const FACTS_JOB_STALE_MS = 8 * 60_000;

/** Write only the job state, leaving the facts and the last check alone. */
export async function setFactsJob(ownerId: string, clientId: string, base: BrandFacts, job: BrandFacts["checkJob"]): Promise<void> {
  const fresh = (await getFacts(ownerId, clientId).catch(() => null)) ?? base;
  await saveFacts(ownerId, clientId, { ...fresh, checkJob: job });
}

export async function saveFacts(ownerId: string, clientId: string, facts: BrandFacts): Promise<void> {
  const { error } = await createAdminClient().from("clients").update({ facts }).eq("id", clientId).eq("owner_id", ownerId);
  if (error) throw new Error(`Could not save brand facts: ${error.message}`);
}

/** Write only the Facts check result, leaving the founder's facts alone. */
export async function saveFactCheck(ownerId: string, clientId: string, base: BrandFacts, check: FactCheck): Promise<void> {
  const fresh = (await getFacts(ownerId, clientId).catch(() => null)) ?? base;
  await saveFacts(ownerId, clientId, { ...fresh, check, checkJob: null });
}

export async function setEmailWeek(clientId: string, week: string): Promise<void> {
  await createAdminClient().from("clients").update({ moves_email_week: week }).eq("id", clientId);
}

/* ── ChatGPT Business Hub log (hub_logs) ───────────────────────────── */

export interface HubLog {
  loggedOn: string;
  mentions: number;
  clicks: number;
}

export async function listHubLogs(ownerId: string, domain: string): Promise<HubLog[]> {
  const { data } = await createAdminClient()
    .from("hub_logs")
    .select("logged_on, mentions, clicks")
    .eq("owner_id", ownerId)
    .eq("domain", domain)
    .order("logged_on", { ascending: false })
    .limit(26);
  return (data ?? []).map((r) => ({ loggedOn: r.logged_on as string, mentions: Number(r.mentions), clicks: Number(r.clicks) }));
}

export async function addHubLog(ownerId: string, domain: string, mentions: number, clicks: number): Promise<void> {
  const { error } = await createAdminClient()
    .from("hub_logs")
    .upsert({ owner_id: ownerId, domain, logged_on: new Date().toISOString().slice(0, 10), mentions, clicks }, { onConflict: "owner_id,domain,logged_on" });
  if (error) throw new Error(`Could not save the Business Hub numbers: ${error.message}`);
}
