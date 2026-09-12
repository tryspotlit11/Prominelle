"use client";

import { useEffect, useState } from "react";

interface LeaderboardEntry {
  brandName: string;
  domain: string;
  score: number;
  rank: number;
  isUser: boolean;
}

interface LeaderboardData {
  category: string;
  totalBrands: number;
  userRank: number;
  entries: LeaderboardEntry[];
}

export default function Leaderboard({
  category,
  domain,
}: {
  category: string;
  domain: string;
}) {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/leaderboard?category=${encodeURIComponent(category)}&domain=${encodeURIComponent(domain)}`)
      .then(r => r.json())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [category, domain]);

  if (loading) {
    return (
      <div className="px-5 py-6">
        <p className="text-body-13 text-ink-faint">Loading leaderboard...</p>
      </div>
    );
  }

  if (!data || data.totalBrands < 2) {
    return (
      <div className="px-5 py-6">
        <p className="text-body-13 text-ink-faint">
          Not enough data yet. Leaderboard populates as more brands in {category} are scanned.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="px-5 py-3 border-b border-hairline">
        <p className="text-body-13 text-ink-muted">
          <span className="numeric font-[590] text-accent">#{data.userRank}</span> of{" "}
          <span className="numeric">{data.totalBrands}</span> brands in {data.category}
        </p>
      </div>
      <div className="divide-y divide-hairline">
        {data.entries.map((entry, i) => {
          const showGap =
            i > 0 && entry.rank - data.entries[i - 1].rank > 1;
          return (
            <div key={entry.domain}>
              {showGap && (
                <div className="px-5 py-1.5">
                  <p className="text-center text-body-13 text-ink-faint">···</p>
                </div>
              )}
              <div
                className={[
                  "flex items-center gap-3 px-5 py-2.5",
                  entry.isUser ? "bg-accent-soft" : "",
                ].join(" ")}
              >
                <span className="numeric w-8 text-right text-body-13 text-ink-faint">
                  {entry.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={[
                    "truncate text-body-13",
                    entry.isUser ? "font-[590] text-accent" : "text-ink",
                  ].join(" ")}>
                    {entry.brandName}
                  </p>
                  <p className="truncate text-body-13 text-ink-faint font-mono">
                    {entry.domain}
                  </p>
                </div>
                <span className="numeric text-body-13 text-ink-secondary tabular-nums">
                  {entry.score}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
