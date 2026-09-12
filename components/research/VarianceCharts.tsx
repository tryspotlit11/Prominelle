"use client";

function Bar({
  label,
  count,
  maxCount,
}: {
  label: string;
  count: number;
  maxCount: number;
}) {
  const pct = maxCount > 0 ? (count / maxCount) * 100 : 0;

  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-right text-body-13 tabular-nums text-ink-muted">
        {label}
      </span>
      <div className="relative h-7 flex-1 overflow-hidden rounded-sm bg-surface-alt">
        <div
          className="absolute inset-y-0 left-0 rounded-sm bg-accent/20 transition-all duration-500"
          style={{ width: `${Math.max(pct, 2)}%` }}
        />
        <div
          className="absolute inset-y-0 left-0 rounded-sm bg-accent transition-all duration-500"
          style={{ width: `${Math.max(pct, 1)}%`, maxWidth: "100%" }}
        />
      </div>
      <span className="w-8 shrink-0 text-right font-mono text-[12px] tabular-nums text-ink-faint">
        {count}
      </span>
    </div>
  );
}

export default function VarianceCharts({
  mentionRateDistribution,
  positionSpreadDistribution,
}: {
  mentionRateDistribution: { bucket: string; count: number }[];
  positionSpreadDistribution: { bucket: string; count: number }[];
}) {
  const mentionMax = Math.max(...mentionRateDistribution.map(d => d.count), 1);
  const spreadMax = Math.max(...positionSpreadDistribution.map(d => d.count), 1);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Mention rate distribution */}
      <div className="rounded-card border border-hairline p-5">
        <p className="label-mono mb-4 text-ink-faint">
          mention rate distribution
        </p>
        <div className="grid gap-2">
          {mentionRateDistribution.map(d => (
            <Bar
              key={d.bucket}
              label={d.bucket}
              count={d.count}
              maxCount={mentionMax}
            />
          ))}
        </div>
        <p className="mt-3 text-[11px] text-ink-faint">
          Fraction of repeat runs that mentioned the brand, bucketed.
        </p>
      </div>

      {/* Position spread distribution */}
      <div className="rounded-card border border-hairline p-5">
        <p className="label-mono mb-4 text-ink-faint">
          position spread distribution
        </p>
        <div className="grid gap-2">
          {positionSpreadDistribution.map(d => (
            <Bar
              key={d.bucket}
              label={d.bucket}
              count={d.count}
              maxCount={spreadMax}
            />
          ))}
        </div>
        <p className="mt-3 text-[11px] text-ink-faint">
          Difference between best and worst position across repeat runs.
        </p>
      </div>
    </div>
  );
}
