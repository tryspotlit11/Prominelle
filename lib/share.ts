/* ── Share links: one scan's report, public and read-only ────────────────
   Bet P2 (9 Nov 2026). The owner presses "Share report" on the Overview and
   gets tryspotlit.com/s/<token>. Anyone with the link sees that scan's
   report (no login, not indexed); turning it off deletes the row, so the
   link dies at once. Table: public.report_shares (migration 024).

   The token is the whole secret: 18 random bytes, base64url (24 chars).
   Every read and write runs on the server; owner checks happen here, the
   public page only ever looks a row up by its token. ────────────────── */

import { randomBytes } from "crypto";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { listClients } from "@/lib/clients";
import { buildReport, parseFilters } from "@/lib/report-metrics";
import type { BrandReport } from "@/lib/brand-report";
import type { DashboardScanSummary } from "@/lib/store";

const TOKEN_RE = /^[A-Za-z0-9_-]{22,64}$/;

export function sharePath(token: string): string {
  return `/s/${token}`;
}

function newToken(): string {
  return randomBytes(18).toString("base64url");
}

/* The owner's live link for a scan, if any. */
export async function getShareForScan(ownerId: string, scanId: string): Promise<string | null> {
  const { data } = await createAdminClient()
    .from("report_shares")
    .select("token")
    .eq("scan_id", scanId)
    .eq("owner_id", ownerId)
    .maybeSingle();
  return (data?.token as string | undefined) ?? null;
}

/* Create the link, or hand back the one that exists. Only the scan's owner. */
export async function createShare(ownerId: string, scanId: string): Promise<string | null> {
  const supabase = createAdminClient();
  const { data: scan } = await supabase.from("scans").select("user_id").eq("id", scanId).maybeSingle();
  if (!scan || scan.user_id !== ownerId) return null;

  const existing = await getShareForScan(ownerId, scanId);
  if (existing) return existing;

  const token = newToken();
  const { error } = await supabase.from("report_shares").insert({ token, scan_id: scanId, owner_id: ownerId });
  if (error) {
    /* two clicks at once: the other insert won, use its token */
    const again = await getShareForScan(ownerId, scanId);
    if (again) return again;
    console.error("[share] create failed:", error.message);
    throw new Error("Could not create the share link");
  }
  return token;
}

/* Turn the link off. Only the owner; a no-op when there is none. */
export async function revokeShare(ownerId: string, scanId: string): Promise<void> {
  const { error } = await createAdminClient().from("report_shares").delete().eq("scan_id", scanId).eq("owner_id", ownerId);
  if (error) throw new Error("Could not turn the share link off");
}

export interface SharedReport {
  report: BrandReport;
  /** When this scan's answers were collected. */
  collectedAt: string;
}

const SCAN_COLUMNS =
  "id, user_id, business_name, domain, category, score, broad_score, category_score, rank, total_in_category, created_at, competitors, competitor_scores, source_list, gaps, questions, delta, overall_confidence, prompt_set_frozen";

type Row = Record<string, unknown> & { id: string; created_at: string };

function toSummary(row: Row): DashboardScanSummary {
  return {
    id: row.id,
    businessName: row.business_name as string,
    domain: (row.domain as string) || "",
    category: (row.category as string) || "",
    score: (row.score as number) || 0,
    rank: (row.rank as number) || 0,
    totalInCategory: (row.total_in_category as number) || 0,
    createdAt: row.created_at,
    broadScore: (row.broad_score as number) || 0,
    categoryScore: (row.category_score as number) || 0,
    competitors: (row.competitors as string[]) || [],
    competitorScores: (row.competitor_scores as Record<string, number>) || {},
    sourceList: (row.source_list as DashboardScanSummary["sourceList"]) || [],
    gaps: (row.gaps as DashboardScanSummary["gaps"]) || [],
    questions: (row.questions as DashboardScanSummary["questions"]) || [],
    delta: (row.delta as DashboardScanSummary["delta"]) || undefined,
    overallConfidence: (row.overall_confidence as number) ?? 0,
    promptSetFrozen: (row.prompt_set_frozen as boolean) ?? false,
  };
}

/* The public side: the report behind a token, exactly as the owner's
   Overview would build it on the day of the shared scan (that scan and
   the owner's earlier scans of the same brand, so the trend is real).
   Nothing about the account leaves here: no email, no other brands. */
/* cached per request: the page and its metadata share one load */
export const loadSharedReport = cache(loadSharedReportUncached);

/* One more open of the public page (outreach check). Never throws. */
export async function countShareView(token: string): Promise<void> {
  const { error } = await createAdminClient().rpc("count_report_share_view", { share_token: token });
  if (error) console.error("[share] view count failed:", error.message);
}

async function loadSharedReportUncached(token: string): Promise<SharedReport | null> {
  if (!TOKEN_RE.test(token)) return null;
  const supabase = createAdminClient();
  const { data: share } = await supabase.from("report_shares").select("scan_id, owner_id").eq("token", token).maybeSingle();
  if (!share) return null;

  const { data: shared } = await supabase.from("scans").select(SCAN_COLUMNS).eq("id", share.scan_id).maybeSingle();
  if (!shared || shared.user_id !== share.owner_id || !shared.category) return null;
  const latest = shared as unknown as Row;

  const [{ data: rows }, clients] = await Promise.all([
    supabase
      .from("scans")
      .select(SCAN_COLUMNS)
      .eq("user_id", share.owner_id)
      .eq("domain", shared.domain)
      .not("category", "is", null)
      .lte("created_at", shared.created_at)
      .order("created_at", { ascending: false })
      .limit(24),
    listClients(share.owner_id as string).catch(() => []),
  ]);

  const history = ((rows as unknown as Row[] | null) ?? [latest]).map(toSummary);
  if (!history.some((s) => s.id === latest.id)) history.unshift(toSummary(latest));
  const client = clients.find((c) => c.domain === shared.domain);

  return {
    collectedAt: latest.created_at,
    report: {
      model: buildReport(history, parseFilters({}), Date.parse(latest.created_at) + 60_000, client?.competitors ?? []),
      history,
      latestId: latest.id,
      category: (latest.category as string) || "",
      repeat: {},
      focusedFromAll: false,
      brandCount: 1,
      freshness: { lastChecked: latest.created_at, tracking: false, nextCheck: null },
      client: null,
    },
  };
}

/* One line for the preview card and the page title, from this scan only.
   Not named: "ChatGPT named A, B and C, not You". Named: your place. */
export function shareHeadline(report: BrandReport): { brand: string; line: string; detail: string } {
  const { model } = report;
  const you = model.brands.find((b) => b.isYou);
  const brand = you?.name || model.you.name;
  const rivals = [...model.brands].filter((b) => !b.isYou && b.mentions > 0).sort((a, b) => b.mentions - a.mentions);
  const top = rivals.slice(0, 3).map((b) => b.name);
  const list = top.length > 1 ? `${top.slice(0, -1).join(", ")} and ${top[top.length - 1]}` : top[0] ?? "other brands";
  if (!you || you.mentions === 0) {
    return { brand, line: `ChatGPT named ${list}, not ${brand}`, detail: `${brand} was named in 0 of ${model.answers} answers` };
  }
  const place = [...model.brands].sort((a, b) => b.coverage - a.coverage).findIndex((b) => b.isYou) + 1;
  const leader = rivals[0];
  return {
    brand,
    line: `ChatGPT named ${brand} in ${you.mentions} of ${model.answers} answers`,
    detail: place === 1 || !leader ? `#${place} of ${model.brands.length} brands` : `#${place} of ${model.brands.length} brands · ${leader.name} leads`,
  };
}
