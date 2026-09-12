import { createAdminClient } from "@/lib/supabase/admin";

export type ExperimentStatus = "planned" | "baseline" | "running" | "complete" | "archived";

export interface Experiment {
  id: string;
  userId: string;
  domain: string;
  title: string;
  hypothesis: string;
  variable: string;
  changeDescription: string | null;
  status: ExperimentStatus;
  scanIdBefore: string | null;
  scanIdAfter: string | null;
  scoreBefore: number | null;
  scoreAfter: number | null;
  rankBefore: number | null;
  rankAfter: number | null;
  resultSummary: string | null;
  resultData: Record<string, unknown> | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

function toExp(row: Record<string, unknown>): Experiment {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    domain: row.domain as string,
    title: row.title as string,
    hypothesis: row.hypothesis as string,
    variable: row.variable as string,
    changeDescription: (row.change_description as string) || null,
    status: row.status as ExperimentStatus,
    scanIdBefore: (row.scan_id_before as string) || null,
    scanIdAfter: (row.scan_id_after as string) || null,
    scoreBefore: row.score_before as number | null,
    scoreAfter: row.score_after as number | null,
    rankBefore: row.rank_before as number | null,
    rankAfter: row.rank_after as number | null,
    resultSummary: (row.result_summary as string) || null,
    resultData: (row.result_data as Record<string, unknown>) || null,
    startedAt: (row.started_at as string) || null,
    completedAt: (row.completed_at as string) || null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export interface CreateExperiment {
  userId: string;
  domain: string;
  title: string;
  hypothesis: string;
  variable: string;
  changeDescription?: string;
}

export async function createExperiment(input: CreateExperiment): Promise<Experiment> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("experiments")
    .insert({
      user_id: input.userId,
      domain: input.domain,
      title: input.title,
      hypothesis: input.hypothesis,
      variable: input.variable,
      change_description: input.changeDescription ?? null,
    })
    .select()
    .single();

  if (error || !data) throw new Error(`Could not create experiment: ${error?.message}`);
  return toExp(data);
}

export async function verifyExperimentOwner(
  id: string,
  userId: string,
): Promise<boolean> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("experiments")
    .select("id")
    .eq("id", id)
    .eq("user_id", userId)
    .single();
  return !!data;
}

export async function listExperiments(
  userId: string,
  domain?: string,
): Promise<Experiment[]> {
  const supabase = createAdminClient();
  let query = supabase
    .from("experiments")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (domain) query = query.eq("domain", domain);

  const { data, error } = await query;
  if (error || !data) return [];
  return data.map(toExp);
}

export async function setBaseline(
  id: string,
  scanId: string,
  score: number,
  rank: number,
): Promise<Experiment | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("experiments")
    .update({
      status: "baseline",
      scan_id_before: scanId,
      score_before: score,
      rank_before: rank,
      started_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) return null;
  return toExp(data);
}

export async function startExperiment(id: string): Promise<Experiment | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("experiments")
    .update({
      status: "running",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) return null;
  return toExp(data);
}

export async function completeExperiment(
  id: string,
  scanId: string,
  score: number,
  rank: number,
  resultSummary: string,
  resultData?: Record<string, unknown>,
): Promise<Experiment | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("experiments")
    .update({
      status: "complete",
      scan_id_after: scanId,
      score_after: score,
      rank_after: rank,
      result_summary: resultSummary,
      result_data: resultData ?? null,
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) return null;
  return toExp(data);
}
