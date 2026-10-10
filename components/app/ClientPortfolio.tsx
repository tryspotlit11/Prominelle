"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ArrowRightIcon, ChevronDownIcon } from "@/components/app/features/icons";
import {
  BTN_PRIMARY,
  Change,
  DomainLabel,
  EmptyState,
  FOCUS,
  RowTh,
  Section,
  StatusPill,
  TBody,
  TableScroll,
  Td,
  Th,
  type Tone,
} from "@/components/app/features/ui";
import type { ClientPortfolioRow } from "@/lib/clients";

/* A worklist table, not a card grid: one row per brand, sorted by what needs
   attention first. Status is icon + words; colour only reinforces it. */

type SortKey = "attention" | "score" | "delta" | "fixes" | "lastScan";

const SORT_LABELS: Record<SortKey, string> = {
  attention: "Needs attention first",
  score: "Highest visibility score",
  delta: "Biggest score change",
  fixes: "Most open fixes",
  lastScan: "Most recently scanned",
};

function formatDate(iso: string | null): string {
  if (!iso) return "Never";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
}

function attentionStatus(row: ClientPortfolioRow): { tone: Tone; label: string } {
  const critical = row.lostSources > 0 || !row.lastScanAt;
  const warn = row.attention >= 15;

  if (critical) {
    return row.lostSources > 0
      ? {
          tone: "bad",
          label: `${row.lostSources} ${row.lostSources > 1 ? "sources" : "source"} lost`,
        }
      : { tone: "warn", label: "Never scanned" };
  }
  if (warn) return { tone: "warn", label: "Needs a look" };
  return { tone: "good", label: "Steady" };
}

export default function ClientPortfolio({
  rows,
}: {
  rows: ClientPortfolioRow[];
}) {
  const [sort, setSort] = useState<SortKey>("attention");
  const sortId = useId();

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
      <EmptyState
        title="No brands yet"
        action={
          <Link href="/scan" className={BTN_PRIMARY}>
            Run your first scan
          </Link>
        }
      >
        Every website you scan becomes a brand here. Add one and this page
        becomes your worklist: the brand that needs you most is always on top.
      </EmptyState>
    );
  }

  const sortedBy = (key: SortKey) => (sort === key ? "descending" : undefined);

  return (
    <Section
      id="brands"
      title="All brands"
      description="Needs a look means the scan is out of date, the score dropped, or fixes are waiting."
      actions={
        <div className="flex items-center gap-2">
          <label htmlFor={sortId} className="text-body-13 text-ink-muted">
            Sort by
          </label>
          <span className="relative inline-flex">
            <select
              id={sortId}
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className={`min-h-10 cursor-pointer appearance-none rounded-[10px] border border-white/[0.13] bg-surface py-2 pr-9 pl-3 text-body-13 font-[500] text-ink transition-colors duration-150 hover:border-white/20 ${FOCUS}`}
            >
              {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                <option key={key} value={key}>
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
            <ChevronDownIcon
              size={14}
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-muted"
            />
          </span>
        </div>
      }
    >
      <p role="status" aria-live="polite" className="sr-only">
        {`Sorted by ${SORT_LABELS[sort].toLowerCase()}.`}
      </p>
      <TableScroll label="All brands" minWidth="54rem">
        <thead>
          <tr>
            <Th>Brand</Th>
            <Th ariaSort={sortedBy("attention")}>Status</Th>
            <Th align="right" ariaSort={sort === "score" || sort === "delta" ? "descending" : undefined}>
              Visibility score
            </Th>
            <Th align="right">Rank</Th>
            <Th align="right" ariaSort={sortedBy("fixes")}>
              Open fixes
            </Th>
            <Th align="right" ariaSort={sortedBy("lastScan")}>
              Last scan
            </Th>
            <Th>Weekly re-scan</Th>
            <Th align="right">
              <span className="sr-only">Results</span>
            </Th>
          </tr>
        </thead>
        <TBody>
          {sorted.map((row) => {
            const status = attentionStatus(row);
            const name = row.brandName || row.displayName || row.domain;
            return (
              <tr key={row.id}>
                <RowTh>
                  {row.lastScanId ? (
                    <Link
                      href={`/report/${row.lastScanId}`}
                      className={`-mx-1.5 -my-1 flex min-h-10 items-center rounded-[8px] px-1.5 py-1 transition-colors duration-150 hover:bg-white/[0.04] ${FOCUS}`}
                    >
                      <DomainLabel
                        domain={row.domain}
                        name={name !== row.domain ? name : undefined}
                      />
                      <span className="sr-only"> — open latest report</span>
                    </Link>
                  ) : (
                    <DomainLabel domain={row.domain} name={name !== row.domain ? name : undefined} />
                  )}
                </RowTh>

                <Td>
                  <StatusPill tone={status.tone}>{status.label}</StatusPill>
                </Td>

                <Td align="right" className="whitespace-nowrap">
                  <span className="inline-flex items-baseline justify-end gap-2">
                    <span className="numeric text-body-15 font-[550] text-ink">{row.score ?? "—"}</span>
                    {row.score != null && <Change value={row.scoreDelta} />}
                  </span>
                </Td>

                <Td align="right" className="numeric">
                  {row.rank ? `#${row.rank}` : "—"}
                </Td>

                <Td align="right" className="numeric">
                  {row.openFixes || "—"}
                </Td>

                <Td align="right" className="whitespace-nowrap">
                  {formatDate(row.lastScanAt)}
                </Td>

                <Td>
                  {row.trackingEnabled ? (
                    <StatusPill tone="good">On</StatusPill>
                  ) : (
                    <StatusPill tone="neutral">Off</StatusPill>
                  )}
                </Td>

                <Td align="right">
                  <Link
                    href={`/app/clients/${row.id}/record`}
                    className={`inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-[8px] px-2 font-[500] text-accent transition-colors duration-150 hover:text-accent-hover ${FOCUS}`}
                  >
                    Results
                    <span className="sr-only"> for {name}</span>
                    <ArrowRightIcon size={13} />
                  </Link>
                </Td>
              </tr>
            );
          })}
        </TBody>
      </TableScroll>
    </Section>
  );
}
