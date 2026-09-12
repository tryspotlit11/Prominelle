import type { DashboardScanSummary } from "./store";

export interface DashboardStats {
  avgScore: number;
  namedPrompts: number;
  totalPrompts: number;
  avgSourceCoverage: number;
  bestRankLabel: string;
  categoryCount: number;
  topScore: number;
  strongestLabel: string;
  topReports: DashboardScanSummary[];
  topDomains: { domain: string; citationCount: number }[];
  topCategory: string;
  topCategoryCount: number;
  topCompetitor: string;
  topCompetitorLead: number;
}

export interface PromptRow {
  scanId: string;
  businessName: string;
  category: string;
  question: string;
  type: "category" | "brand";
  mentioned: boolean;
}

export function buildDashboardStats(scans: DashboardScanSummary[]): DashboardStats {
  if (scans.length === 0) {
    return {
      avgScore: 0,
      namedPrompts: 0,
      totalPrompts: 0,
      avgSourceCoverage: 0,
      bestRankLabel: "#0/0",
      categoryCount: 0,
      topScore: 0,
      strongestLabel: "",
      topReports: [],
      topDomains: [],
      topCategory: "",
      topCategoryCount: 0,
      topCompetitor: "",
      topCompetitorLead: 0,
    };
  }

  const totalScore = scans.reduce((sum, scan) => sum + scan.score, 0);
  const avgScore = Math.round(totalScore / scans.length);

  const promptCounts = scans.reduce(
    (acc, scan) => {
      acc.named += scan.questions.filter((question) => question.mentioned).length;
      acc.total += scan.questions.length;
      return acc;
    },
    { named: 0, total: 0 },
  );

  const sourceCoverage = scans.map((scan) => {
    if (scan.sourceList.length === 0) return 0;
    const owned = scan.sourceList.filter((source) => source.brandPresent).length;
    return Math.round((owned / scan.sourceList.length) * 100);
  });
  const avgSourceCoverage = Math.round(
    sourceCoverage.reduce((sum, value) => sum + value, 0) / sourceCoverage.length,
  );

  const bestRank = scans.reduce(
    (best, scan) => {
      const currentRatio =
        scan.totalInCategory > 0
          ? scan.rank / scan.totalInCategory
          : Number.POSITIVE_INFINITY;
      if (currentRatio < best.ratio) {
        return {
          ratio: currentRatio,
          rank: scan.rank,
          total: scan.totalInCategory,
        };
      }
      return best;
    },
    {
      ratio: Number.POSITIVE_INFINITY,
      rank: scans[0]?.rank ?? 0,
      total: scans[0]?.totalInCategory ?? 0,
    },
  );

  const categoryCounts = new Map<string, number>();
  const competitorPressure = new Map<string, { count: number; totalLead: number }>();
  const domainCounts = new Map<string, number>();

  for (const scan of scans) {
    const category = scan.category || "uncategorized";
    categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);

    for (const [competitor, score] of Object.entries(scan.competitorScores)) {
      const entry = competitorPressure.get(competitor) ?? {
        count: 0,
        totalLead: 0,
      };
      entry.count += 1;
      entry.totalLead += Math.max(0, score - scan.score);
      competitorPressure.set(competitor, entry);
    }

    for (const source of scan.sourceList) {
      domainCounts.set(
        source.domain,
        (domainCounts.get(source.domain) ?? 0) + (source.citationCount || 1),
      );
    }
  }

  const topCategoryEntry =
    [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
  const topCompetitorEntry =
    [...competitorPressure.entries()].sort((a, b) => b[1].count - a[1].count)[0] ??
    [];

  return {
    avgScore,
    namedPrompts: promptCounts.named,
    totalPrompts: promptCounts.total,
    avgSourceCoverage,
    bestRankLabel: `#${bestRank.rank}/${bestRank.total || 0}`,
    categoryCount: categoryCounts.size,
    topScore: Math.max(...scans.map((scan) => scan.score)),
    strongestLabel: scans.reduce((best, scan) =>
      scan.score > best.score ? scan : best,
      scans[0],
    ).businessName,
    topReports: [...scans].sort((a, b) => b.score - a.score).slice(0, 7),
    topDomains: [...domainCounts.entries()]
      .map(([domain, citationCount]) => ({ domain, citationCount }))
      .sort((a, b) => b.citationCount - a.citationCount)
      .slice(0, 8),
    topCategory: String(topCategoryEntry[0] ?? "uncategorized"),
    topCategoryCount: Number(topCategoryEntry[1] ?? 0),
    topCompetitor: String(topCompetitorEntry[0] ?? ""),
    topCompetitorLead: topCompetitorEntry[1]
      ? Math.round(topCompetitorEntry[1].totalLead / topCompetitorEntry[1].count)
      : 0,
  };
}

export interface BoardRow {
  name: string;
  score: number;
  isYou: boolean;
}

/* "Where do I sit against the names I compete with" is the most useful single
   object on a visibility dashboard — it answers the question the user actually
   opened the app with, which a lone average score never does.

   Built from the most recent scan only. Averaging competitor scores across
   scans would rank brands from unrelated categories against each other. */
export function getCompetitorBoard(scans: DashboardScanSummary[]) {
  const latest = scans[0];
  if (!latest) return null;

  const rows: BoardRow[] = [
    { name: latest.businessName, score: latest.score, isYou: true },
    ...Object.entries(latest.competitorScores).map(([name, score]) => ({
      name,
      score,
      isYou: false,
    })),
  ].sort((a, b) => b.score - a.score);

  return {
    brand: latest.businessName,
    category: latest.category || "uncategorized",
    rows,
  };
}

export function formatShortDate(date: string | undefined) {
  if (!date) return "Unknown";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

export function getRecentPrompts(
  scans: DashboardScanSummary[],
  limit = 10,
): PromptRow[] {
  return scans.flatMap((scan) =>
    scan.questions.map((question) => ({
      scanId: scan.id,
      businessName: scan.businessName,
      category: scan.category,
      question: question.question,
      type: question.type,
      mentioned: question.mentioned,
    })),
  ).slice(0, limit);
}

export function getGapDomains(scans: DashboardScanSummary[]) {
  const byDomain = new Map<string, number>();

  for (const scan of scans) {
    for (const gap of scan.gaps) {
      byDomain.set(gap.domain, (byDomain.get(gap.domain) ?? 0) + gap.citationCount);
    }
  }

  return [...byDomain.entries()]
    .map(([domain, citations]) => ({ domain, citations }))
    .sort((a, b) => b.citations - a.citations)
    .slice(0, 8);
}
