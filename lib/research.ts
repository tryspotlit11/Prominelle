import { createAdminClient } from "@/lib/supabase/admin";
import type { RepeatStats } from "./variants";

export interface VarianceDataPoint {
  domain: string;
  slot: string;
  mentionRate: number;
  positionSpread: [number | null, number | null];
  runCount: number;
  confidence: number;
}

export interface ResearchAggregate {
  totalDomains: number;
  totalQuestions: number;
  totalRuns: number;
  avgMentionRate: number;
  domainsWithVariance: number;
  varianceRate: number;
  mentionRateDistribution: { bucket: string; count: number }[];
  positionSpreadDistribution: { bucket: string; count: number }[];
  dataPoints: VarianceDataPoint[];
  generatedAt: string;
}

export async function getResearchAggregate(): Promise<ResearchAggregate | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("scans")
    .select("domain, repeat_stats")
    .not("repeat_stats", "is", null)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error || !data || data.length === 0) return null;

  const seen = new Map<string, typeof data[0]>();
  for (const row of data) {
    if (!seen.has(row.domain)) seen.set(row.domain, row);
  }

  const dataPoints: VarianceDataPoint[] = [];

  for (const [domain, row] of seen) {
    const stats = row.repeat_stats as Record<string, RepeatStats> | null;
    if (!stats) continue;

    for (const [slot, s] of Object.entries(stats)) {
      if (s.runCount < 2) continue;
      dataPoints.push({
        domain,
        slot,
        /* computeRepeatStats (lib/variants.ts) stores mentionRate as a
           0–100 percentage; everything below works in 0–1 fractions. Reading
           it raw is what printed "6667%" on /research. */
        mentionRate: s.mentionRate / 100,
        positionSpread: s.positionSpread,
        runCount: s.runCount,
        confidence: s.confidence,
      });
    }
  }

  if (dataPoints.length === 0) return null;

  /* only domains that contributed at least one usable pair */
  const measuredDomains = new Set(dataPoints.map((d) => d.domain)).size;

  const totalRuns = dataPoints.reduce((sum, d) => sum + d.runCount, 0);
  const avgMentionRate = dataPoints.reduce((sum, d) => sum + d.mentionRate, 0) / dataPoints.length;

  const domainsWithVariance = new Set(
    dataPoints.filter(d => {
      const [min, max] = d.positionSpread;
      return min !== null && max !== null && min !== max;
    }).map(d => d.domain),
  ).size;

  const mentionBuckets = [
    { bucket: "0%", min: 0, max: 0 },
    { bucket: "1–20%", min: 0.01, max: 0.2 },
    { bucket: "21–40%", min: 0.21, max: 0.4 },
    { bucket: "41–60%", min: 0.41, max: 0.6 },
    { bucket: "61–80%", min: 0.61, max: 0.8 },
    { bucket: "81–100%", min: 0.81, max: 1.0 },
  ];

  const mentionRateDistribution = mentionBuckets.map(b => ({
    bucket: b.bucket,
    count: dataPoints.filter(d =>
      d.mentionRate >= b.min && d.mentionRate <= b.max,
    ).length,
  }));

  const spreadBuckets = [
    { bucket: "No spread", value: 0 },
    { bucket: "1 position", value: 1 },
    { bucket: "2 positions", value: 2 },
    { bucket: "3+ positions", value: 3 },
  ];

  const positionSpreadDistribution = spreadBuckets.map(b => ({
    bucket: b.bucket,
    count: dataPoints.filter(d => {
      const [min, max] = d.positionSpread;
      if (min === null || max === null) return b.value === 0;
      const spread = max - min;
      return b.value === 3 ? spread >= 3 : spread === b.value;
    }).length,
  }));

  return {
    totalDomains: measuredDomains,
    totalQuestions: dataPoints.length,
    totalRuns,
    avgMentionRate,
    domainsWithVariance,
    varianceRate: measuredDomains > 0 ? domainsWithVariance / measuredDomains : 0,
    mentionRateDistribution,
    positionSpreadDistribution,
    dataPoints,
    generatedAt: new Date().toISOString(),
  };
}
