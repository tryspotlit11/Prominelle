import type { CSSProperties } from "react";
import InView from "@/components/site/InView";

type Row = { bucket: string; count: number };

/* One horizontal bar chart. Bars grow from zero once, when the chart
   scrolls into view (site kit .fx-grow-x); with reduced motion or no JS
   they simply appear. Every count is printed next to its bar, so the chart
   reads without the bars at all. */
function Chart({
  title,
  caption,
  rows,
  unit,
}: {
  title: string;
  caption: string;
  rows: Row[];
  unit: string;
}) {
  const max = Math.max(...rows.map((r) => r.count), 1);
  const total = rows.reduce((s, r) => s + r.count, 0);

  return (
    <InView as="figure" className="window flex flex-col p-6 sm:p-7">
      <figcaption>
        <h3 className="text-body-17 font-[500] text-ink">{title}</h3>
        <p className="mt-1 text-body-13 text-ink-muted">{caption}</p>
      </figcaption>

      <ul className="mt-7 grid gap-3.5">
        {rows.map((r, i) => {
          const pct = (r.count / max) * 100;
          return (
            <li key={r.bucket} className="grid grid-cols-[5.75rem_minmax(0,1fr)_1.75rem] items-center gap-3">
              <span className="numeric text-right text-body-13 text-ink-secondary">{r.bucket}</span>
              <span className="relative h-3 overflow-hidden rounded-full bg-white/[0.05]">
                {r.count > 0 ? (
                  <span
                    className="fx-grow-x absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent/70 to-accent"
                    style={{ width: `${pct}%`, "--i": i + 1 } as CSSProperties}
                  />
                ) : (
                  <span className="absolute inset-y-0 left-0 w-1.5 rounded-full bg-white/[0.14]" />
                )}
              </span>
              <span className={`numeric text-right text-body-13 ${r.count > 0 ? "font-[500] text-ink" : "text-ink-muted"}`}>
                {r.count}
                <span className="sr-only"> {unit}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-auto pt-6 text-body-13 text-ink-muted">
        <span className="numeric">n = {total}</span> question–domain pairs
      </p>
    </InView>
  );
}

export default function VarianceCharts({
  mentionRateDistribution,
  positionSpreadDistribution,
}: {
  mentionRateDistribution: Row[];
  positionSpreadDistribution: Row[];
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Chart
        title="How often the brand was named"
        caption="Share of repeat runs that mentioned the brand, grouped."
        rows={mentionRateDistribution}
        unit="pairs"
      />
      <Chart
        title="How far its position moved"
        caption="Gap between best and worst position across repeat runs."
        rows={positionSpreadDistribution}
        unit="pairs"
      />
    </div>
  );
}
