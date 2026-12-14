"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { ArrowRightIcon, ChevronDownIcon } from "@/components/app/features/icons";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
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
import Modal from "@/components/app/report/Modal";
import type { ClientPortfolioRow } from "@/lib/clients";
import { ago } from "@/components/app/report/format";

/* A worklist table, not a card grid: one row per brand, sorted by what needs
   attention first. Status is icon + words; colour only reinforces it. */

type SortKey = "attention" | "score" | "delta" | "lastScan";

const SORT_LABELS: Record<SortKey, string> = {
  attention: "Needs attention first",
  score: "Highest visibility rate",
  delta: "Biggest visibility change",
  lastScan: "Most recently scanned",
};

function formatDate(iso: string | null): string {
  if (!iso) return "Never";
  /* the same wording and UTC date as the report header ("Checked 2 days
     ago", "Oct 23"), so one scan never reads as two different days */
  return ago(iso);
}

function attentionStatus(row: ClientPortfolioRow): { tone: Tone; label: string } {
  if (row.status === "archived") return { tone: "neutral", label: "Archived" };
  if (row.status === "paused") return { tone: "neutral", label: "Paused" };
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
  const router = useRouter();
  const [sort, setSort] = useState<SortKey>("attention");
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string; domain: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const sortId = useId();
  const deleteDescriptionId = useId();
  const cancelDeleteButton = useRef<HTMLButtonElement>(null);

  async function remove() {
    if (!pendingDelete || deleting) return;
    const { id, name } = pendingDelete;
    setError(null);
    setNotice("");
    setDeleting(true);
    try {
      const res = await fetch(`/api/clients?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const result = await res.json().catch(() => ({})) as { deleted?: boolean; error?: string };
      if (!res.ok || !result.deleted) throw new Error(result.error || "Could not delete this brand. Try again.");
      setPendingDelete(null);
      setDeleted((previous) => [...previous, id]);
      setNotice(`${name} deleted.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete this brand. Try again.");
    } finally {
      setDeleting(false);
    }
  }

  const sorted = rows.filter((row) => !deleted.includes(row.id)).sort((a, b) => {
    switch (sort) {
      case "score":
        return (b.score ?? -1) - (a.score ?? -1);
      case "delta":
        return (b.scoreDelta ?? -999) - (a.scoreDelta ?? -999);
      case "lastScan":
        return (
          new Date(b.lastScanAt ?? 0).getTime() -
          new Date(a.lastScanAt ?? 0).getTime()
        );
      default:
        return b.attention - a.attention;
    }
  });

  if (sorted.length === 0) {
    return (
      <>
      {notice && <p role="status" className="text-body-13 text-ink-secondary">{notice}</p>}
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
      </>
    );
  }

  const sortedBy = (key: SortKey) => (sort === key ? "descending" : undefined);

  return (
    <Section
      id="brands"
      title="All brands"
      description="Needs a look means the scan is out of date, or visibility dropped."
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
        {notice || `Sorted by ${SORT_LABELS[sort].toLowerCase()}.`}
      </p>
      {pendingDelete && (
        <Modal
          title={`Delete ${pendingDelete.name}?`}
          eyebrow={pendingDelete.domain !== pendingDelete.name ? pendingDelete.domain : undefined}
          descriptionId={deleteDescriptionId}
          initialFocus={cancelDeleteButton}
          dismissible={!deleting}
          onClose={() => setPendingDelete(null)}
          footer={
            <div className="flex flex-wrap justify-end gap-2">
              <button ref={cancelDeleteButton} type="button" onClick={() => setPendingDelete(null)} disabled={deleting} className={BTN_SECONDARY}>
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void remove()}
                disabled={deleting}
                className={`inline-flex min-h-10 items-center rounded-[10px] bg-danger px-4 text-body-13 font-[600] text-[#211010] transition-colors hover:bg-[#ff928c] disabled:opacity-60 ${FOCUS}`}
              >
                {deleting ? "Deleting…" : "Delete permanently"}
              </button>
            </div>
          }
        >
          <div className="px-5 py-4 sm:px-6">
            <p id={deleteDescriptionId} className="text-body-13 leading-6 text-ink-secondary">
              Weekly tracking will stop. This brand’s scans, shared reports, and Improve moves will be permanently deleted.
            </p>
            {error && <p role="alert" className="mt-2 text-body-13 text-danger">{error}</p>}
          </div>
        </Modal>
      )}
      <TableScroll label="All brands" minWidth="54rem">
        <thead>
          <tr>
            <Th>Brand</Th>
            <Th ariaSort={sortedBy("attention")}>Status</Th>
            <Th align="right" ariaSort={sort === "score" || sort === "delta" ? "descending" : undefined}>
              Visibility rate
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
                  <button
                    type="button"
                    className={`mt-1 inline-flex min-h-7 items-center rounded-[6px] px-1.5 text-[12px] font-[500] text-danger hover:bg-danger/10 disabled:opacity-50 ${FOCUS}`}
                    aria-label={`Delete ${name}`}
                    onClick={(event) => {
                      event.currentTarget.focus();
                      setError(null);
                      setPendingDelete({ id: row.id, name, domain: row.domain });
                    }}
                  >
                    Delete brand
                  </button>
                </RowTh>

                <Td>
                  <StatusPill tone={status.tone}>{status.label}</StatusPill>
                </Td>

                <Td align="right" className="whitespace-nowrap">
                  <span className="inline-flex items-baseline justify-end gap-2">
                    <span className="numeric text-body-15 font-[550] text-ink">{row.score == null ? "—" : `${row.score}%`}</span>
                    {row.score != null && <Change value={row.scoreDelta} />}
                  </span>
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
