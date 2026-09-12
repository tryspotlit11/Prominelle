"use client";

import { useState } from "react";
import type { ClientPortfolioRow } from "@/lib/clients";

/* A dense table, not a card grid. Twenty cards is the generic-SaaS tell;
   tabular figures with status chips read as an instrument. */

type SortKey = "attention" | "score" | "delta" | "fixes" | "lastScan";

function formatDate(iso: string | null): string {
  if (!iso) return "never";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
}

function Delta({ value }: { value: number | null }) {
  if (value === null) return <span className="text-ink-faint">—</span>;
  const tone =
    value > 0 ? "text-emerald-500" : value < 0 ? "text-red-400" : "text-ink-faint";
  return (
    <span className={`tabular-nums ${tone}`}>
      {value > 0 ? "+" : ""}
      {value}
    </span>
  );
}

function AttentionDot({ row }: { row: ClientPortfolioRow }) {
  const critical = row.lostSources > 0 || !row.lastScanAt;
  const warn = row.attention >= 15;

  const tone = critical
    ? "bg-red-400"
    : warn
      ? "bg-amber-500"
      : "bg-emerald-500/60";

  const label = critical
    ? row.lostSources > 0
      ? `${row.lostSources} source${row.lostSources > 1 ? "s" : ""} lost`
      : "never scanned"
    : warn
      ? "needs a look"
      : "steady";

  return (
    <span className="flex items-center gap-2" title={label}>
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${tone}`} />
      <span className="text-[11px] text-ink-faint">{label}</span>
    </span>
  );
}

export default function ClientPortfolio({
  rows,
}: {
  rows: ClientPortfolioRow[];
}) {
  const [sort, setSort] = useState<SortKey>("attention");

  const sorted = [...rows].sort((a, b) => {
    switch (sort) {
      case "score":
        return (b.score ?? -1) - (a.score ?? -1);
      case "delta":
        return (b.scoreDelta ?? -999) - (a.scoreDelta ?? -999);
      case "fixes":
        return b.openFixes - a.openFixes;
      case "lastScan":
        return (
          new Date(b.lastScanAt ?? 0).getTime() -
          new Date(a.lastScanAt ?? 0).getTime()
        );
      default:
        return b.attention - a.attention;
    }
  });

  if (rows.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-card border border-dashed border-hairline-strong px-5 py-16 text-center">
        <div>
          <p className="text-body-15 font-[510] text-ink-muted">
            No brands yet
          </p>
          <p className="mt-1 max-w-[42ch] text-body-13 text-ink-faint">
            Every domain you scan becomes a brand here. Add one and this
            becomes your worklist.
          </p>
        </div>
      </div>
    );
  }

  const COLS: { key: SortKey | null; label: string; align?: string }[] = [
    { key: null, label: "Brand" },
    { key: "attention", label: "Status" },
    { key: "score", label: "Score", align: "text-right" },
    { key: "delta", label: "Δ", align: "text-right" },
    { key: null, label: "Rank", align: "text-right" },
    { key: "fixes", label: "Open fixes", align: "text-right" },
    { key: "lastScan", label: "Last scan", align: "text-right" },
    { key: null, label: "Tracking" },
    { key: null, label: "", align: "text-right" },
  ];

  return (
    <div className="overflow-x-auto rounded-card border border-hairline">
      <table className="w-full min-w-[860px] border-collapse">
        <thead>
          <tr className="border-b border-hairline">
            {COLS.map(c => (
              <th
                key={c.label}
                className={`label-mono px-4 py-3 font-normal text-ink-faint ${c.align ?? "text-left"}`}
              >
                {c.key ? (
                  <button
                    onClick={() => setSort(c.key!)}
                    className={`cursor-pointer transition-colors hover:text-ink ${
                      sort === c.key ? "text-accent" : ""
                    }`}
                  >
                    {c.label}
                  </button>
                ) : (
                  c.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map(row => (
            <tr
              key={row.id}
              className="border-b border-hairline transition-colors last:border-b-0 hover:bg-surface-raised"
            >
              <td className="px-4 py-3">
                <a
                  href={row.lastScanId ? `/report/${row.lastScanId}` : "#"}
                  className="text-body-13 font-[510] text-ink hover:text-accent"
                >
                  {row.brandName || row.displayName || row.domain}
                </a>
                <p className="text-[11px] text-ink-faint">{row.domain}</p>
              </td>

              <td className="px-4 py-3">
                <AttentionDot row={row} />
              </td>

              <td className="px-4 py-3 text-right text-body-13 tabular-nums text-ink">
                {row.score ?? "—"}
              </td>

              <td className="px-4 py-3 text-right text-body-13">
                <Delta value={row.scoreDelta} />
              </td>

              <td className="px-4 py-3 text-right text-body-13 tabular-nums text-ink-secondary">
                {row.rank ? `#${row.rank}` : "—"}
              </td>

              <td className="px-4 py-3 text-right text-body-13 tabular-nums text-ink-secondary">
                {row.openFixes || "—"}
              </td>

              <td className="px-4 py-3 text-right text-body-13 tabular-nums text-ink-secondary">
                {formatDate(row.lastScanAt)}
              </td>

              <td className="px-4 py-3">
                {row.trackingEnabled ? (
                  <span className="label-mono rounded-sm bg-accent-soft px-2 py-0.5 text-accent">
                    weekly
                  </span>
                ) : (
                  <span className="label-mono text-ink-faint">off</span>
                )}
              </td>

              <td className="px-4 py-3 text-right">
                <a
                  href={`/app/clients/${row.id}/record`}
                  className="text-body-13 text-accent transition-colors hover:text-accent-hover"
                >
                  record →
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
