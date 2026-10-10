/* Query fan-out matching: does one of the brand's own pages answer a search?
   Used by lib/fan-outs.ts, which predicts the searches per tracked prompt. */

import type { PageStructure } from "./parse";

export interface SubQuery {
  query: string;
  intent: string;
  matchedUrl: string | null;
  matchScore: number;
  isGap: boolean;
  matchReason: string;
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
  /* No clear signal: a plain research search, not a brand lookup. */
  return "research";
}
