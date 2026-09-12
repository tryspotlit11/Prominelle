import { createAdminClient } from "@/lib/supabase/admin";

export interface LeaderboardEntry {
  brandName: string;
  domain: string;
  score: number;
  rank: number;
  isUser: boolean;
}

export interface LeaderboardResult {
  category: string;
  totalBrands: number;
  userRank: number;
  entries: LeaderboardEntry[];
}

export async function getCategoryLeaderboard(
  category: string,
  userDomain: string,
  limit = 20,
): Promise<LeaderboardResult> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("scans")
    .select("business_name, domain, score, created_at")
    .eq("category", category)
    .not("score", "is", null)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return { category, totalBrands: 0, userRank: 0, entries: [] };
  }

  const latestByDomain = new Map<string, { brandName: string; domain: string; score: number }>();
  for (const row of data) {
    const d = row.domain as string;
    if (!latestByDomain.has(d)) {
      latestByDomain.set(d, {
        brandName: row.business_name as string,
        domain: d,
        score: (row.score as number) || 0,
      });
    }
  }

  const sorted = [...latestByDomain.values()].sort((a, b) => b.score - a.score);

  const totalBrands = sorted.length;
  let userRank = 0;

  const entries: LeaderboardEntry[] = sorted.map((entry, i) => {
    const rank = i + 1;
    const isUser = entry.domain === userDomain;
    if (isUser) userRank = rank;
    return { ...entry, rank, isUser };
  });

  const topEntries = entries.slice(0, limit);

  const userEntry = entries.find(e => e.isUser);
  if (userEntry && userEntry.rank > limit) {
    topEntries.push(userEntry);
  }

  return { category, totalBrands, userRank, entries: topEntries };
}
