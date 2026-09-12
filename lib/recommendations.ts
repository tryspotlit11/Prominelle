import { createAdminClient } from "@/lib/supabase/admin";
import { fixLimit, type PlanId } from "@/lib/plans";
import {
  generateArtefactRecommendations,
  type Artefact,
  type ArtefactType,
  type ArtefactGenerationInput,
} from "@/lib/artefacts";
import type { SourceEntry } from "@/lib/citations";
import type { DiagnosticsResult } from "@/lib/diagnostics";

export type RecommendationStatus = "suggested" | "todo" | "done" | "archived";

export interface Recommendation {
  id: string;
  userId: string;
  domain: string;
  scanId: string;
  sourceDomain: string;
  action: string;
  detail: string | null;
  category: string | null;
  artefactType: ArtefactType | null;
  artefact: Artefact | null;
  status: RecommendationStatus;
  scoreBefore: number | null;
  scoreAfter: number | null;
  rankBefore: number | null;
  rankAfter: number | null;
  scanIdBefore: string | null;
  scanIdAfter: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

function toRec(row: Record<string, unknown>): Recommendation {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    domain: row.domain as string,
    scanId: row.scan_id as string,
    sourceDomain: row.source_domain as string,
    action: row.action as string,
    detail: (row.detail as string) || null,
    category: (row.category as string) || null,
    artefactType: (row.artefact_type as ArtefactType) || null,
    artefact: (row.artefact as Artefact) || null,
    status: row.status as RecommendationStatus,
    scoreBefore: row.score_before as number | null,
    scoreAfter: row.score_after as number | null,
    rankBefore: row.rank_before as number | null,
    rankAfter: row.rank_after as number | null,
    scanIdBefore: row.scan_id_before as string | null,
    scanIdAfter: row.scan_id_after as string | null,
    completedAt: row.completed_at as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export interface CreateRecommendation {
  userId: string;
  domain: string;
  scanId: string;
  sourceDomain: string;
  action: string;
  detail?: string;
  category?: string;
  artefactType?: ArtefactType;
  artefact?: Artefact;
}

export async function createRecommendations(
  recs: CreateRecommendation[],
): Promise<Recommendation[]> {
  if (recs.length === 0) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("recommendations")
    .insert(
      recs.map(r => ({
        user_id: r.userId,
        domain: r.domain,
        scan_id: r.scanId,
        source_domain: r.sourceDomain,
        action: r.action,
        detail: r.detail ?? null,
        category: r.category ?? null,
        artefact_type: r.artefactType ?? null,
        artefact: r.artefact ?? null,
      })),
    )
    .select();

  if (error) throw new Error(`Could not create recommendations: ${error.message}`);
  return (data || []).map(toRec);
}

export async function getRecommendationById(
  id: string,
  userId: string,
): Promise<Recommendation | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("recommendations")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  return toRec(data);
}

export async function listUserRecommendations(
  userId: string,
  status?: RecommendationStatus[],
): Promise<Recommendation[]> {
  const supabase = createAdminClient();
  let query = supabase
    .from("recommendations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (status && status.length > 0) {
    query = query.in("status", status);
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data.map(toRec);
}

export async function listRecommendations(
  userId: string,
  domain: string,
  status?: RecommendationStatus[],
): Promise<Recommendation[]> {
  const supabase = createAdminClient();
  let query = supabase
    .from("recommendations")
    .select("*")
    .eq("user_id", userId)
    .eq("domain", domain)
    .order("created_at", { ascending: false });

  if (status && status.length > 0) {
    query = query.in("status", status);
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data.map(toRec);
}

export async function updateRecommendationStatus(
  id: string,
  status: RecommendationStatus,
  outcome?: {
    scoreBefore: number;
    scoreAfter: number;
    rankBefore: number;
    rankAfter: number;
    scanIdBefore: string;
    scanIdAfter: string;
  },
): Promise<Recommendation | null> {
  const supabase = createAdminClient();
  const update: Record<string, unknown> = {
    status,
    updated_at: new Date().toISOString(),
  };

  if (status === "done") {
    update.completed_at = new Date().toISOString();
    if (outcome) {
      update.score_before = outcome.scoreBefore;
      update.score_after = outcome.scoreAfter;
      update.rank_before = outcome.rankBefore;
      update.rank_after = outcome.rankAfter;
      update.scan_id_before = outcome.scanIdBefore;
      update.scan_id_after = outcome.scanIdAfter;
    }
  }

  const { data, error } = await supabase
    .from("recommendations")
    .update(update)
    .eq("id", id)
    .select()
    .single();

  if (error || !data) return null;
  return toRec(data);
}

export async function getFixUsage(
  userId: string,
): Promise<{ used: number; limit: number; remaining: number }> {
  const supabase = createAdminClient();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const { count, error } = await supabase
    .from("recommendations")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "done")
    .gte("completed_at", monthStart.toISOString());

  const used = error ? 0 : (count ?? 0);

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", userId)
    .single();

  const planId: PlanId = (profile?.plan as PlanId) || "free";
  const limit = fixLimit(planId);

  return { used, limit, remaining: Math.max(0, limit - used) };
}

export function generateRecommendations(
  domain: string,
  scanId: string,
  gaps: SourceEntry[],
  category: string,
  opts?: {
    brandName?: string;
    nounPhrase?: string;
    competitors?: string[];
    diagnostics?: DiagnosticsResult;
  },
): Omit<CreateRecommendation, "userId">[] {
  const input: ArtefactGenerationInput = {
    brandName: opts?.brandName || domain,
    domain,
    category,
    nounPhrase: opts?.nounPhrase,
    competitors: opts?.competitors || [],
    gaps,
    diagnostics: opts?.diagnostics,
  };

  const artefactRecs = generateArtefactRecommendations(input);

  return artefactRecs.map((r) => ({
    domain,
    scanId,
    sourceDomain: r.sourceDomain,
    action: r.action,
    detail: r.detail,
    category: r.category,
    artefactType: r.artefactType,
    artefact: r.artefact,
  }));
}
