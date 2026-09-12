import type { ReactNode } from "react";
import Link from "next/link";
import InfoHint from "@/components/ui/InfoHint";

export interface Metric {
  label: string;
  value: string;
  sub: string;
  /** Plain-English meaning of the metric. Every metric should carry one. */
  hint?: string;
  locked?: boolean;
  emphasis?: boolean;
  upgradeFeature?: string;
}

function Lock() {
  return (
    <svg
      width="9"
      height="9"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function Cell({ m }: { m: Metric }) {
  const inner = (
    <>
      <p className="label-mono flex items-center gap-1.5 text-ink-faint">
        {m.label}
        {m.hint && <InfoHint text={m.hint} />}
      </p>
      <p
        className={`numeric mt-2.5 text-title-32 ${
          m.locked ? "text-ink-faint/40" : m.emphasis ? "text-accent" : "text-ink"
        }`}
      >
        {m.locked ? "—" : m.value}
      </p>
      <p
        className={`label-mono mt-1.5 inline-flex items-center gap-1 ${
          m.locked ? "text-ink-faint" : "text-ink-muted"
        }`}
      >
        {m.locked && <Lock />}
        {m.locked && m.upgradeFeature ? (
          <span className="text-accent/60 transition-colors group-hover:text-accent">
            early access
          </span>
        ) : (
          m.sub
        )}
      </p>
    </>
  );

  if (m.locked && m.upgradeFeature) {
    return (
      <Link
        href={`/app/upgrade?feature=${m.upgradeFeature}`}
        className="group bg-surface px-4 py-4 transition-colors hover:bg-surface-alt sm:px-5"
      >
        {inner}
      </Link>
    );
  }

  return <div className="bg-surface px-4 py-4 sm:px-5">{inner}</div>;
}

const COLS: Record<number, string> = {
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
  5: "sm:grid-cols-3 lg:grid-cols-5",
  6: "sm:grid-cols-3 lg:grid-cols-6",
  7: "sm:grid-cols-3 lg:grid-cols-7",
};

/* No overflow-hidden: the radius is 0 so it bought nothing, and it clipped
   the hint tooltips off the bottom of the strip. */
export default function MetricStrip({
  metrics,
  children,
}: {
  metrics: Metric[];
  children?: ReactNode;
}) {
  return (
    <div
      className={`grid grid-cols-2 gap-px border border-hairline bg-hairline ${
        COLS[metrics.length] ?? "sm:grid-cols-4"
      }`}
    >
      {metrics.map((m) => (
        <Cell key={m.label} m={m} />
      ))}
      {children}
    </div>
  );
}
