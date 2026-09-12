import { ungroundedQuery } from "@/lib/gemini";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DiscoveredPage } from "./crawl";
import type { PageStructure } from "./parse";

export interface SubQuery {
  query: string;
  intent: string;
  matchedUrl: string | null;
  matchScore: number;
  isGap: boolean;
  matchReason: string;
}

export interface FanOutResult {
  id: string;
  siteId: string;
  parentQuery: string;
  subQueries: SubQuery[];
  gapCount: number;
  coveredCount: number;
  createdAt: string;
}

// ── Generate sub-queries from domain context ──────────────────────────

export async function generateSubQueries(
  domain: string,
  brandContext: string,
  pages?: { url: string; structure: PageStructure }[],
): Promise<{ parentQuery: string; subQueries: string[] }> {
  try {
    const prompt = `You are analyzing how AI search engines break down user questions.

A user wants to learn about services/products from this website: ${domain}
${brandContext ? `Context about the brand: ${brandContext}` : ""}

Step 1: Write ONE realistic question a potential customer would ask an AI assistant about this type of business/service.
Step 2: List the 6-8 sub-queries that an AI search engine (like ChatGPT, Perplexity, or Google AI) would internally generate to answer that question. These are the hidden queries AI runs before composing its answer.

Each sub-query should be specific and searchable — the kind of thing AI would actually look up.

Format your response EXACTLY like this (no extra text):
PARENT: [the main question]
SUB: [sub-query 1]
SUB: [sub-query 2]
SUB: [sub-query 3]
SUB: [sub-query 4]
SUB: [sub-query 5]
SUB: [sub-query 6]`;

    const response = await ungroundedQuery(prompt);
    return parseSubQueryResponse(response);
  } catch (err) {
    console.error("[fan-out] LLM call failed, using smart fallback:", err);
    return generateFallbackQueries(domain, pages);
  }
}

function generateFallbackQueries(
  domain: string,
  pages?: { url: string; structure: PageStructure }[],
): { parentQuery: string; subQueries: string[] } {
  const brandName = domain.replace(/\.(com|io|ai|co|org|net)$/, "").replace(/^www\./, "");
  const parentQuery = `What is ${brandName} and what do they offer?`;

  const subQueries: string[] = [
    `${brandName} overview and features`,
    `${brandName} pricing and plans`,
    `${brandName} vs competitors comparison`,
    `${brandName} reviews and reputation`,
    `how to get started with ${brandName}`,
    `${brandName} use cases and examples`,
  ];

  if (pages && pages.length > 0) {
    for (const page of pages) {
      const h1s = page.structure.headings.filter((h) => h.level === 1);
      for (const h1 of h1s) {
        const text = h1.text.trim();
        if (text.length > 10 && text.length < 80 && !subQueries.some((q) => q.toLowerCase().includes(text.toLowerCase().slice(0, 20)))) {
          subQueries.push(text.toLowerCase().startsWith("how") || text.toLowerCase().startsWith("what")
            ? text
            : `what is ${text}`);
          if (subQueries.length >= 8) break;
        }
      }
      if (subQueries.length >= 8) break;
    }
  }

  return { parentQuery, subQueries: subQueries.slice(0, 8) };
}

function parseSubQueryResponse(
  response: string,
): { parentQuery: string; subQueries: string[] } {
  const lines = response.split("\n").map((l) => l.trim()).filter(Boolean);

  let parentQuery = "";
  const subQueries: string[] = [];

  for (const line of lines) {
    if (line.startsWith("PARENT:")) {
      parentQuery = line.replace("PARENT:", "").trim();
    } else if (line.startsWith("SUB:")) {
      const q = line.replace("SUB:", "").trim();
      if (q) subQueries.push(q);
    }
  }

  if (!parentQuery) {
    parentQuery = "What does this business offer?";
  }

  if (subQueries.length === 0) {
    subQueries.push(
      `${parentQuery} overview`,
      `${parentQuery} features`,
      `${parentQuery} pricing`,
    );
  }

  return { parentQuery, subQueries };
}

// ── Map sub-queries to pages ──────────────────────────────────────────

export function mapSubQueriesToPages(
  subQueries: string[],
  pages: { url: string; structure: PageStructure }[],
): SubQuery[] {
  return subQueries.map((query) => {
    const queryTerms = tokenize(query);
    let bestMatch: { url: string; score: number; reason: string } | null = null;

    for (const page of pages) {
      const score = scorePage(queryTerms, query, page);
      if (score.value > 0.15 && (!bestMatch || score.value > bestMatch.score)) {
        bestMatch = { url: page.url, score: score.value, reason: score.reason };
      }
    }

    return {
      query,
      intent: classifyIntent(query),
      matchedUrl: bestMatch?.url ?? null,
      matchScore: bestMatch?.score ?? 0,
      isGap: !bestMatch,
      matchReason: bestMatch?.reason ?? "No page on your site covers this topic",
    };
  });
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .filter((w) => !STOP_WORDS.has(w));
}

const STOP_WORDS = new Set([
  "the", "and", "for", "are", "but", "not", "you", "all", "can", "had",
  "her", "was", "one", "our", "out", "has", "its", "how", "who", "what",
  "when", "where", "which", "why", "this", "that", "with", "from", "they",
  "been", "have", "many", "some", "them", "than", "each", "make", "like",
  "does", "will", "about", "there", "their", "would", "could", "should",
  "these", "those", "being", "other", "most", "more", "very",
]);

function scorePage(
  queryTerms: string[],
  rawQuery: string,
  page: { url: string; structure: PageStructure },
): { value: number; reason: string } {
  const { structure: s } = page;
  let score = 0;
  let reason = "";

  const title = (s.meta.title || "").toLowerCase();
  const desc = (s.meta.description || "").toLowerCase();
  const h1Text = s.headings
    .filter((h) => h.level === 1)
    .map((h) => h.text.toLowerCase())
    .join(" ");
  const allHeadings = s.headings.map((h) => h.text.toLowerCase()).join(" ");
  const url = page.url.toLowerCase();

  const titleTokens = tokenize(title);
  const descTokens = tokenize(desc);
  const h1Tokens = tokenize(h1Text);
  const headingTokens = tokenize(allHeadings);
  const urlTokens = url.split(/[/\-_.]/).filter((w) => w.length > 2);

  const titleOverlap = queryTerms.filter((t) => titleTokens.includes(t)).length;
  const descOverlap = queryTerms.filter((t) => descTokens.includes(t)).length;
  const h1Overlap = queryTerms.filter((t) => h1Tokens.includes(t)).length;
  const headingOverlap = queryTerms.filter((t) => headingTokens.includes(t)).length;
  const urlOverlap = queryTerms.filter((t) => urlTokens.includes(t)).length;

  if (queryTerms.length > 0) {
    const titleRatio = titleOverlap / queryTerms.length;
    const descRatio = descOverlap / queryTerms.length;
    const h1Ratio = h1Overlap / queryTerms.length;

    if (h1Ratio >= 0.5) {
      score += 0.4;
      reason = "H1 matches query";
    }
    if (titleRatio >= 0.4) {
      score += 0.3;
      reason = reason || "Title matches query";
    }
    if (descRatio >= 0.3) {
      score += 0.15;
      reason = reason || "Description matches query";
    }
    if (headingOverlap > 1) {
      score += 0.1;
      reason = reason || "Sub-headings match query";
    }
    if (urlOverlap > 0) {
      score += 0.05;
      reason = reason || "URL path matches query";
    }
  }

  const jsonLdTypes = s.jsonLd.map((j) => (j.type || "").toLowerCase());
  if (
    rawQuery.toLowerCase().includes("faq") &&
    jsonLdTypes.includes("faqpage")
  ) {
    score += 0.2;
    reason = "FAQ page with FAQPage schema";
  }
  if (
    rawQuery.toLowerCase().includes("how to") &&
    jsonLdTypes.includes("howto")
  ) {
    score += 0.2;
    reason = "HowTo page with HowTo schema";
  }

  return { value: Math.min(score, 1), reason };
}

function classifyIntent(query: string): string {
  const q = query.toLowerCase();
  if (q.includes("how to") || q.includes("guide") || q.includes("tutorial")) return "how-to";
  if (q.includes("vs") || q.includes("compare") || q.includes("alternative")) return "comparison";
  if (q.includes("price") || q.includes("cost") || q.includes("pricing")) return "commercial";
  if (q.includes("review") || q.includes("best") || q.includes("top")) return "evaluation";
  if (q.includes("what is") || q.includes("define") || q.includes("meaning")) return "informational";
  return "navigational";
}

// ── Run fan-out and save ──────────────────────────────────────────────

export async function runFanOut(
  siteId: string,
  domain: string,
  brandContext: string,
  pages: { url: string; structure: PageStructure }[],
): Promise<FanOutResult> {
  const { parentQuery, subQueries: rawSubQueries } = await generateSubQueries(
    domain,
    brandContext,
    pages,
  );

  const mapped = mapSubQueriesToPages(rawSubQueries, pages);
  const gapCount = mapped.filter((q) => q.isGap).length;
  const coveredCount = mapped.length - gapCount;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("audit_queries")
    .insert({
      site_id: siteId,
      parent_query: parentQuery,
      sub_queries: mapped,
      gap_count: gapCount,
      covered_count: coveredCount,
    })
    .select()
    .single();

  if (error) {
    console.error("[fan-out] save failed:", error.message);
    throw new Error("Could not save fan-out results");
  }

  return toFanOutResult(data);
}

// ── Get latest fan-out for a site ─────────────────────────────────────

export async function getLatestFanOut(
  siteId: string,
): Promise<FanOutResult | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("audit_queries")
    .select("*")
    .eq("site_id", siteId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  return data ? toFanOutResult(data) : null;
}

// ── Row mapper ────────────────────────────────────────────────────────

function toFanOutResult(row: Record<string, unknown>): FanOutResult {
  return {
    id: row.id as string,
    siteId: row.site_id as string,
    parentQuery: row.parent_query as string,
    subQueries: (row.sub_queries as SubQuery[]) || [],
    gapCount: (row.gap_count as number) || 0,
    coveredCount: (row.covered_count as number) || 0,
    createdAt: row.created_at as string,
  };
}
