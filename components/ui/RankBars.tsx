"use client";

import * as m from "motion/react-m";

export type RankRow = { name: string; score: number; isYou?: boolean };

/* Horizontal rows, not vertical columns. The old vertical chart gave each
   brand ~64px of label width, which truncated every real competitor name. */
export default function RankBars({
  rows,
  className = "",
}: {
  rows: RankRow[];
  className?: string;
}) {
  const sorted = [...rows].sort((a, b) => b.score - a.score);
  const max = Math.max(...sorted.map((r) => r.score), 1);

  return (
    <div className={`flex flex-col ${className}`}>
      {sorted.map((row, i) => (
        <div
          key={row.name}
          className={`group grid grid-cols-[1fr_auto] items-center gap-x-4 border-b border-hairline py-2.5 last:border-0 ${
            row.isYou ? "bg-accent-soft -mx-3 rounded-field px-3" : ""
          }`}
        >
          <div className="min-w-0">
            <div className="mb-1.5 flex items-baseline gap-2">
              <span className="label-mono text-ink-faint">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className={`truncate text-body-15 ${
                  row.isYou ? "font-[590] text-ink" : "text-ink-secondary"
                }`}
              >
                {row.name}
              </span>
              {row.isYou && (
                <span className="label-mono shrink-0 text-accent">you</span>
              )}
            </div>
            <div className="h-[5px] w-full overflow-hidden rounded-full bg-white/[0.055]">
              <m.div
                data-reveal
                className="h-full rounded-full"
                style={{
                  background: row.isYou ? "var(--accent)" : "var(--border-loud)",
                  transformOrigin: "left",
                }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: row.score / max }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 0.85,
                  delay: 0.06 * i,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            </div>
          </div>
          <span
            className={`numeric text-title-20 tabular-nums ${
              row.isYou ? "text-accent" : "text-ink-muted"
            }`}
          >
            {row.score}
          </span>
        </div>
      ))}
    </div>
  );
}
