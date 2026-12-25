import { createAdminClient } from "@/lib/supabase/admin";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./auth";
import { getActiveClientId } from "./active-client";
import type { Citation } from "./gemini";
import type { SourceEntry } from "./citations";
import { classifySource } from "./verdict";
import { linkScanSources } from "./source-links";
import type { VariantResult, RepeatStats } from "./variants";
import type { DiagnosticsResult } from "./diagnostics";
import type { ColdKnowledgeResult } from "./cold-poll";
import type { ScanQuestion } from "./prompts";
import type { ScanDelta } from "./deltas";
import type { AnswerBlock, AnswerLink } from "./answer-blocks";
import type { AnswerSentiment } from "./sentiment";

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
  promptSet?: ScanQuestion[];
  repeatStats?: Record<string, RepeatStats>;
  promptSetFrozen?: boolean;
  overallConfidence?: number;
  delta?: ScanDelta;
  createdAt?: string;
  /** The same questions in the other AIs and countries (migration 029).
      The main fields above are always ChatGPT in the main country. */
  views?: ScanView[];
}

export type AnswerEngine = "chatgpt" | "google_ai_mode" | "gemini";

/** One AI in one country: the questions as that AI answered them. */
export interface ScanView {
  engine: AnswerEngine;
  /** lowercase ISO-2, or "global" */
  country: string;
  /** visibility (same formula as the main score), 0–100 */
  score: number;
  questions: QuestionData[];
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
  searchQuery?: string;
  /** Topic of the question (see ScanQuestion.kind). */
  kind?: string;
  /** "chatgpt" = the real ChatGPT app (Bright Data); missing on older scans,
      which were all simulated. "sample" = made up for the /demo report */
  engine?: AnswerEngine | "simulated" | "sample";
  /** web searches the engine ran for this answer (live answers only) */
  fanOuts?: string[];
  /** ChatGPT's own flag: did it search the web? Absent on older scans;
      lib/moves/mode.ts then falls back to sources and searches. */
  searched?: boolean;
  /** the answer as ChatGPT laid it out (cards, pictures, chips, tables) */
  blocks?: AnswerBlock[];
  /** links in the answer — mostly brands' official sites, used for logos */
  links?: AnswerLink[];
  /** how the answer talks about the brand (answers that name it only) */
  sentiment?: AnswerSentiment;
}

export async function saveScan(
  id: string,
  data: ScanData,
  options?: { userId?: string | null; clientId?: string | null },
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from("scans").insert({
    id,
    user_id: options?.userId ?? null,
    client_id: options?.clientId ?? null,
    domain: data.domain,
    business_name: data.brandName,
    industry: data.category,
    category: data.category,
    noun_phrase: data.nounPhrase ?? null,
    competitors: data.competitors,
    score: data.score,
    broad_score: data.broadScore ?? 0,
    category_score: data.categoryScore ?? 0,
    competitor_scores: data.competitorScores,
    rank: data.rank,
    total_in_category: data.totalInCategory,
    source_list: data.sourceList,
    gaps: data.gaps,
    fan_out_queries: data.fanOutQueries,
    questions: data.questions,
    variants: data.variants ?? [],
    diagnostics: data.diagnostics ?? null,
    cold_knowledge: data.coldKnowledge ?? null,
    prompt_set: data.promptSet ?? null,
    repeat_stats: data.repeatStats ?? null,
    prompt_set_frozen: data.promptSetFrozen ?? false,
    overall_confidence: data.overallConfidence ?? 0,
    delta: data.delta ?? null,
    ...(data.views?.length ? { views: data.views } : {}),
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
  /** Third-party platforms only (review sites, forums, social, reference;
   *  lib/verdict classifySource), ranked by citations, subdomains merged.
   *  Vendor sites are left out on purpose: our early scans are mostly in
   *  our own category, so raw counts put rival tools on top. */
  platforms: { domain: string; citationCount: number; brands: number }[];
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
        .select("domain, category, source_list")
        .not("category", "is", null)
        .order("created_at", { ascending: false })
        .limit(80),
    ]);

    if (error || !data) return null;

    const byDomain = new Map<string, number>();
    const categories = new Set<string>();
    const platform = new Map<string, { citationCount: number; brands: Set<string> }>();

    for (const row of data) {
      if (row.category) categories.add(String(row.category).toLowerCase());
      const list = (row.source_list ?? []) as SourceEntry[];
      for (const s of list) {
        if (!s?.domain) continue;
        const n = s.citationCount || 1;
        byDomain.set(s.domain, (byDomain.get(s.domain) ?? 0) + n);
        const kind = classifySource({ ...s, titles: s.titles ?? [], brandPresent: false });
        if (kind === "review" || kind === "community" || kind === "reference") {
          /* pk.linkedin.com and linkedin.com are one platform */
          const d = s.domain.split(".").slice(-2).join(".");
          const p = platform.get(d) ?? { citationCount: 0, brands: new Set<string>() };
          p.citationCount += n;
          p.brands.add(String(row.domain ?? ""));
          platform.set(d, p);
        }
      }
    }

    return {
      scanCount: count ?? 0,
      categoryCount: categories.size,
      topDomains: [...byDomain.entries()]
        .map(([domain, citationCount]) => ({ domain, citationCount }))
        .sort((a, b) => b.citationCount - a.citationCount)
        .slice(0, 16),
      platforms: [...platform.entries()]
        .map(([domain, p]) => ({ domain, citationCount: p.citationCount, brands: p.brands.size }))
        .sort((a, b) => b.citationCount - a.citationCount || b.brands - a.brands)
        .slice(0, 12),
    };
  } catch {
    return null;
  }
}

/* Both lookups below are scoped to ONE owner. They used to read by domain
   across every account, so a stranger scanning the same domain inherited
   your frozen questions and compared against your last scan. No owner
   (a signed-out preview) means nothing is reused. */
export async function getPromptSetForDomain(
  domain: string,
  ownerId: string | null,
): Promise<ScanQuestion[] | null> {
  if (!ownerId) return null;
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("scans")
      .select("prompt_set")
      .eq("domain", domain)
      .eq("user_id", ownerId)
      .not("prompt_set", "is", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (error || !data?.prompt_set) return null;
    const set = data.prompt_set as ScanQuestion[];
    return Array.isArray(set) && set.length > 0 ? set : null;
  } catch {
    return null;
  }
}

export async function getScanOwnerId(id: string): Promise<string | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("scans")
    .select("user_id")
    .eq("id", id)
    .single();
  return (data?.user_id as string) ?? null;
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
    nounPhrase: data.noun_phrase || undefined,
    competitors: data.competitors || [],
    score: data.score || 0,
    broadScore: data.broad_score || 0,
    categoryScore: data.category_score || 0,
    competitorScores: data.competitor_scores || {},
    rank: data.rank || 0,
    totalInCategory: data.total_in_category || 0,
    sourceList: data.source_list || [],
    gaps: data.gaps || [],
    fanOutQueries: data.fan_out_queries || [],
    questions: data.questions || [],
    variants: data.variants || undefined,
    diagnostics: data.diagnostics || undefined,
    coldKnowledge: data.cold_knowledge || undefined,
    repeatStats: data.repeat_stats || undefined,
    promptSetFrozen: data.prompt_set_frozen ?? false,
    overallConfidence: data.overall_confidence ?? 0,
    promptSet: data.prompt_set || undefined,
    delta: data.delta || undefined,
    createdAt: data.created_at,
    ...(Array.isArray(data.views) && data.views.length ? { views: data.views as ScanView[] } : {}),
  };
}

export async function getPreviousScan(
  domain: string,
  ownerId: string | null,
  excludeId?: string,
): Promise<(ScanData & { id: string }) | null> {
  if (!ownerId) return null;
  try {
    const supabase = createAdminClient();
    let query = supabase
      .from("scans")
      .select("*")
      .eq("domain", domain)
      .eq("user_id", ownerId)
      .not("category", "is", null)
      .order("created_at", { ascending: false })
      .limit(1);

    if (excludeId) {
      query = query.neq("id", excludeId);
    }

    const { data, error } = await query.single();
    if (error || !data) return null;

    return {
      id: data.id,
      domain: data.domain || "",
      brandName: data.business_name,
      category: data.category || "",
      nounPhrase: data.noun_phrase || undefined,
      competitors: data.competitors || [],
      score: data.score || 0,
      broadScore: data.broad_score || 0,
      categoryScore: data.category_score || 0,
      competitorScores: data.competitor_scores || {},
      rank: data.rank || 0,
      totalInCategory: data.total_in_category || 0,
      sourceList: data.source_list || [],
      gaps: data.gaps || [],
      fanOutQueries: data.fan_out_queries || [],
      questions: data.questions || [],
      variants: data.variants || undefined,
      diagnostics: data.diagnostics || undefined,
      coldKnowledge: data.cold_knowledge || undefined,
      repeatStats: data.repeat_stats || undefined,
      promptSetFrozen: data.prompt_set_frozen ?? false,
      overallConfidence: data.overall_confidence ?? 0,
      promptSet: data.prompt_set || undefined,
      delta: data.delta || undefined,
      createdAt: data.created_at,
    };
  } catch {
    return null;
  }
}

/* Just the repeat-run stats of one scan. The report loader used to re-read
   the whole scan row (every answer, ~100 kB+) only to get these. */
export async function getScanRepeatStats(id: string): Promise<ScanData["repeatStats"] | undefined> {
  const { data } = await createAdminClient().from("scans").select("repeat_stats").eq("id", id).maybeSingle();
  return (data?.repeat_stats as ScanData["repeatStats"] | null) || undefined;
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
  broadScore: number;
  categoryScore: number;
  competitors: string[];
  competitorScores: Record<string, number>;
  sourceList: SourceEntry[];
  gaps: SourceEntry[];
  questions: QuestionData[];
  delta?: ScanDelta;
  overallConfidence?: number;
  promptSetFrozen?: boolean;
  /** Google AI Mode, Gemini and extra-country answers (migration 029) */
  views?: ScanView[];
}

export async function listDashboardScans(): Promise<DashboardScanSummary[]> {
  const user = await getCurrentUser();
  if (!user) return [];

  const activeClientId = await getActiveClientId();

  const supabase = createAdminClient();
  let query = supabase
    .from("scans")
    .select(
      "id, business_name, domain, category, score, broad_score, category_score, rank, total_in_category, created_at, competitors, competitor_scores, source_list, gaps, questions, delta, overall_confidence, prompt_set_frozen, views",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(24);

  if (activeClientId) {
    query = query.eq("client_id", activeClientId);
  }

  let { data, error } = await query;

  /* A remembered brand that has no scans for this account (an old cookie
     from another account in the same browser, or a deleted brand) must
     not hide everything: fall back to all of the account's scans. */
  if (!error && data && data.length === 0 && activeClientId) {
    ({ data, error } = await supabase
      .from("scans")
      .select(
        "id, business_name, domain, category, score, broad_score, category_score, rank, total_in_category, created_at, competitors, competitor_scores, source_list, gaps, questions, delta, overall_confidence, prompt_set_frozen, views",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(24));
  }

  if (error || !data) {
    return [];
  }

  return linkScanSources(data.map((row) => ({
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

/** The newest scans of each of a user's brands, newest first, for the Brands
 *  table (which needs the same visibility rate as Overview, not the stored score). */
export async function listRecentScansByClient(
  userId: string,
  clientIds: string[],
  perClient = 2,
): Promise<Map<string, DashboardScanSummary[]>> {
  const out = new Map<string, DashboardScanSummary[]>();
  if (clientIds.length === 0) return out;
  const supabase = createAdminClient();
  const results = await Promise.all(
    clientIds.map((id) =>
      supabase
        .from("scans")
        .select("id, business_name, domain, category, score, broad_score, category_score, rank, total_in_category, created_at, competitors, competitor_scores, source_list, gaps, questions, delta, overall_confidence, prompt_set_frozen, views")
        .eq("user_id", userId)
        .eq("client_id", id)
        .order("created_at", { ascending: false })
        .limit(perClient),
    ),
  );
  results.forEach(({ data }, i) => {
    out.set(
      clientIds[i],
      (data ?? []).map((row) => ({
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
      })),
    );
  });
  return out;
}
