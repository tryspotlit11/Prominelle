import type { ReactNode } from "react";

/* Trakkr, Peec and Otterly all open on the same object: a horizontal row of
   hairline-divided cells, tiny uppercase label over a large number. Not one
   product in the category uses a gauge — a plain number reads as measured,
   a speedometer reads as a quiz result.

   Locked cells stay in the row rather than being hidden. Seeing "—" where a
   number should be is what makes the missing data feel missing. */

export interface Metric {
  label: string;
  value: string;
  sub: string;
  locked?: boolean;
  emphasis?: boolean;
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
  return (
    <div className="bg-surface px-4 py-4 sm:px-5">
      <p className="label-mono text-ink-faint">{m.label}</p>
      <p
        className={`numeric mt-2 text-title-32 ${
          m.locked
            ? "text-ink-faint/50"
            : m.emphasis
              ? "text-accent"
              : "text-ink"
        }`}
      >
        {m.locked ? "—" : m.value}
      </p>
      <p
        className={`label-mono mt-1 inline-flex items-center gap-1 ${
          m.locked ? "text-ink-faint" : "text-ink-muted"
        }`}
      >
        {m.locked && <Lock />}
        {m.sub}
      </p>
    </div>
  );
}

/* Written out rather than interpolated — Tailwind only ships classes it can
   see as literals in the source. */
const COLS: Record<number, string> = {
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
  5: "sm:grid-cols-3 lg:grid-cols-5",
  6: "sm:grid-cols-3 lg:grid-cols-6",
};

export default function MetricStrip({
  metrics,
  children,
}: {
  metrics: Metric[];
  children?: ReactNode;
}) {
  return (
    <div
      className={`grid grid-cols-2 gap-px overflow-hidden rounded-card border border-hairline bg-hairline ${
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
