import { createAdminClient } from "@/lib/supabase/admin";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./auth";
import type { Citation } from "./gemini";
import type { SourceEntry } from "./citations";
import type { VariantResult } from "./variants";
import type { DiagnosticsResult } from "./diagnostics";
import type { ColdKnowledgeResult } from "./cold-poll";

export interface ScanData {
  domain: string;
  brandName: string;
  category: string;
  nounPhrase?: string;
  competitors: string[];
  score: number;
  broadScore?: number;
  categoryScore?: number;
  competitorScores: Record<string, number>;
  rank: number;
  totalInCategory: number;
  sourceList: SourceEntry[];
  gaps: SourceEntry[];
  fanOutQueries: string[];
  questions: QuestionData[];
  variants?: VariantResult[];
  diagnostics?: DiagnosticsResult;
  coldKnowledge?: ColdKnowledgeResult;
  createdAt?: string;
}

export interface QuestionData {
  question: string;
  type: "category" | "brand";
  slot?: string;
  intent?: string;
  text: string;
  citations: Citation[];
  mentioned: boolean;
  position: number | null;
  latencyMs: number;
}

export async function saveScan(
  id: string,
  data: ScanData,
  options?: { userId?: string | null },
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from("scans").insert({
    id,
    user_id: options?.userId ?? null,
    domain: data.domain,
    business_name: data.brandName,
    industry: data.category,
    category: data.category,
    competitors: data.competitors,
    score: data.score,
    competitor_scores: data.competitorScores,
    rank: data.rank,
    total_in_category: data.totalInCategory,
    source_list: data.sourceList,
    gaps: data.gaps,
    fan_out_queries: data.fanOutQueries,
    questions: data.questions,
  });

  if (error) {
    console.error("Supabase save error:", error);
    throw new Error(`Could not save scan: ${error.message}`);
  }
}

export interface LedgerStats {
  scanCount: number;
  categoryCount: number;
  /** Most-cited domains across recent scans — the real gatekeepers. */
  topDomains: { domain: string; citationCount: number }[];
}

/* Powers the hero counter and the ledger marquee with data we actually have,
   replacing the hardcoded brand names that implied customers we don't. Runs
   on the server so the Supabase client never reaches the browser.
   Returns null on any failure — every caller degrades to no proof at all
   rather than to invented proof. */
export async function getLedgerStats(): Promise<LedgerStats | null> {
  try {
    const supabase = createAdminClient();
    /* `category is not null` is what distinguishes a scan from the current
       source-list pipeline from the legacy rows still in this table, which
       only carry business_name/industry/score. Counting those would inflate
       the landing page's proof line with scans of a product that no longer
       exists. */
    const [{ count }, { data, error }] = await Promise.all([
      supabase
        .from("scans")
        .select("id", { count: "exact", head: true })
        .not("category", "is", null),
      supabase
        .from("scans")
        .select("category, source_list")
        .not("category", "is", null)
        .order("created_at", { ascending: false })
        .limit(80),
    ]);

    if (error || !data) return null;

    const byDomain = new Map<string, number>();
    const categories = new Set<string>();

    for (const row of data) {
      if (row.category) categories.add(String(row.category).toLowerCase());
      const list = (row.source_list ?? []) as SourceEntry[];
      for (const s of list) {
        if (!s?.domain) continue;
        byDomain.set(s.domain, (byDomain.get(s.domain) ?? 0) + (s.citationCount || 1));
      }
    }

    return {
      scanCount: count ?? 0,
      categoryCount: categories.size,
      topDomains: [...byDomain.entries()]
        .map(([domain, citationCount]) => ({ domain, citationCount }))
        .sort((a, b) => b.citationCount - a.citationCount)
        .slice(0, 16),
    };
  } catch {
    return null;
  }
}

export async function getScan(id: string): Promise<(ScanData & { id: string }) | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("scans")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    domain: data.domain || "",
    brandName: data.business_name,
    category: data.category || "",
    competitors: data.competitors || [],
    score: data.score || 0,
    competitorScores: data.competitor_scores || {},
    rank: data.rank || 0,
    totalInCategory: data.total_in_category || 0,
    sourceList: data.source_list || [],
    gaps: data.gaps || [],
    fanOutQueries: data.fan_out_queries || [],
    questions: data.questions || [],
    createdAt: data.created_at,
  };
}

export interface SavedScanSummary {
  id: string;
  businessName: string;
  domain: string;
  category: string;
  score: number;
  rank: number;
  totalInCategory: number;
  createdAt: string;
}

export async function listSavedScans(): Promise<SavedScanSummary[]> {
  const user = await getCurrentUser();
  if (!user) return [];

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("scans")
    .select(
      "id, business_name, domain, category, score, rank, total_in_category, created_at",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(24);

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    businessName: row.business_name,
    domain: row.domain || "",
    category: row.category || "",
    score: row.score || 0,
    rank: row.rank || 0,
    totalInCategory: row.total_in_category || 0,
    createdAt: row.created_at,
  }));
}

export interface DashboardScanSummary extends SavedScanSummary {
  competitors: string[];
  competitorScores: Record<string, number>;
  sourceList: SourceEntry[];
  gaps: SourceEntry[];
  questions: QuestionData[];
}

export async function listDashboardScans(): Promise<DashboardScanSummary[]> {
  const user = await getCurrentUser();
  if (!user) return [];

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("scans")
    .select(
      "id, business_name, domain, category, score, rank, total_in_category, created_at, competitors, competitor_scores, source_list, gaps, questions",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(24);

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    businessName: row.business_name,
    domain: row.domain || "",
    category: row.category || "",
    score: row.score || 0,
    rank: row.rank || 0,
    totalInCategory: row.total_in_category || 0,
    createdAt: row.created_at,
    competitors: row.competitors || [],
    competitorScores: row.competitor_scores || {},
    sourceList: row.source_list || [],
    gaps: row.gaps || [],
    questions: row.questions || [],
  }));
}
