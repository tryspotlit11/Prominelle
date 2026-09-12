"use client";

import type { ScanDelta } from "@/lib/deltas";

export default function DeltaBanner({ delta }: { delta: ScanDelta }) {
  const lost = delta.summary.lost;
  const gained = delta.summary.new;
  const scoreChange = delta.scoreDelta;

  if (lost === 0 && gained === 0 && scoreChange === 0) return null;

  const previousDate = delta.previousScanDate
    ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
        new Date(delta.previousScanDate),
      )
    : "last scan";

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border border-hairline px-5 py-3.5">
      <p className="label-mono text-ink-faint">since {previousDate}</p>

      {scoreChange !== 0 && (
        <span
          className={`text-body-13 font-[590] tabular-nums ${scoreChange > 0 ? "text-emerald-500" : "text-red-500"}`}
        >
          {scoreChange > 0 ? "+" : ""}{scoreChange} score
        </span>
      )}

      {lost > 0 && (
        <span className="text-body-13 font-[590] text-red-500 tabular-nums">
          {lost} source{lost === 1 ? "" : "s"} lost
        </span>
      )}

      {gained > 0 && (
        <span className="text-body-13 font-[590] text-emerald-500 tabular-nums">
          {gained} new source{gained === 1 ? "" : "s"}
        </span>
      )}

      {delta.summary.increased > 0 && (
        <span className="text-body-13 text-blue-400 tabular-nums">
          {delta.summary.increased} increased
        </span>
      )}

      {delta.summary.decreased > 0 && (
        <span className="text-body-13 text-amber-500 tabular-nums">
          {delta.summary.decreased} decreased
        </span>
      )}

      <span className="text-body-13 text-ink-faint tabular-nums">
        {delta.summary.stable} stable
      </span>
    </div>
  );
}
