"use client";

import { useState } from "react";
import Link from "next/link";
import Favicon from "@/components/home/Favicon";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { FOCUS, LINK } from "@/components/app/features/ui";
import { KIND_NAME } from "./palette";
import type { ChangeRow } from "@/lib/report-metrics";
import type { DeltaStatus } from "@/lib/deltas";

/* Otterly's "Citation changes": which sites AI leaned on more, less, or not
   at all since the last scan. Tabs carry their counts so an empty tab is
   never a surprise. */

type Tab = "top" | DeltaStatus;

const TABS: { id: Tab; label: string }[] = [
  { id: "top", label: "Most cited" },
  { id: "new", label: "New" },
  { id: "increased", label: "Gaining" },
  { id: "stable", label: "Steady" },
  { id: "decreased", label: "Slipping" },
  { id: "lost", label: "Dropped" },
];

export default function CitationChanges({
  changes,
  limit = 6,
  full = false,
}: {
  changes: ChangeRow[];
  limit?: number;
  /** On the Citations page: no "view all" link, higher limit. */
  full?: boolean;
}) {
  const [tab, setTab] = useState<Tab>("top");
  const count = (t: Tab) => (t === "top" ? changes.filter((c) => c.status !== "lost").length : changes.filter((c) => c.status === t).length);

  const list = (
    tab === "top"
      ? changes.filter((c) => c.status !== "lost").sort((a, b) => b.cited - a.cited)
      : changes
          .filter((c) => c.status === tab)
          .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff) || b.cited - a.cited)
  ).slice(0, limit);

  return (
    <div className="flex flex-col">
      <div role="tablist" aria-label="Source movement" className="relative flex gap-1 overflow-x-auto border-b border-white/[0.06] px-3 sm:px-4">
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t.id)}
              className={`-mb-px inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 border-b-2 px-2.5 text-body-13 font-[500] transition-colors duration-150 ${
                on ? "border-accent text-ink" : "border-transparent text-ink-muted hover:text-ink"
              } ${FOCUS}`}
            >
              {t.label}
              <span className="numeric text-[11px] text-ink-faint">{count(t.id)}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel">
        {list.length === 0 ? (
          <p className="px-5 py-10 text-center text-body-13 text-ink-muted sm:px-6">Nothing in this group.</p>
        ) : (
          <table className="w-full table-fixed text-left">
            <caption className="sr-only">Cited sites, {TABS.find((t) => t.id === tab)?.label}</caption>
            <thead>
              <tr className="text-[12px] text-ink-muted">
                <th scope="col" className="py-2.5 pl-5 font-[500] sm:pl-6">Site</th>
                <th scope="col" className="hidden w-44 py-2.5 pr-3 font-[500] md:table-cell">Type</th>
                <th scope="col" className="w-20 py-2.5 pr-3 text-right font-[500]">Cited</th>
                <th scope="col" className="w-24 py-2.5 pr-5 text-right font-[500] sm:pr-6">Change</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c, i) => (
                <tr
                  key={`${c.domain}-${c.status}`}
                  className="rr-card-in border-t border-white/[0.06] transition-colors duration-150 hover:bg-white/[0.025]"
                  style={{ ["--i" as string]: i }}
                >
                  <th scope="row" className="py-3 pl-5 pr-3 font-normal sm:pl-6">
                    <span className="flex min-w-0 items-center gap-3">
                      <Favicon domain={c.domain} size={20} />
                      <span className="min-w-0">
                        <span className="block truncate text-body-13 font-[500] text-ink">{c.title}</span>
                        <span className="block truncate text-[12px] text-ink-muted">
                          {c.domain}
                          {c.mentionsYou && <span className="text-[#4fd1a5]"> · mentions you</span>}
                        </span>
                      </span>
                    </span>
                  </th>
                  <td className="hidden py-3 pr-3 text-[12px] text-ink-secondary md:table-cell">{KIND_NAME[c.kind]}</td>
                  <td className="numeric py-3 pr-3 text-right text-body-13 text-ink">{c.status === "lost" ? 0 : c.cited}</td>
                  <td className="py-3 pr-5 text-right sm:pr-6">
                    <ChangeCell c={c} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!full && (
        <div className="border-t border-white/[0.06] px-5 py-3 sm:px-6">
          <Link href="/app/sources" className={`inline-flex min-h-8 items-center gap-1.5 text-body-13 ${LINK}`}>
            All sources
            <ArrowRightIcon size={13} />
          </Link>
        </div>
      )}
    </div>
  );
}

function ChangeCell({ c }: { c: ChangeRow }) {
  const base = "numeric inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-[600]";
  if (c.status === "new") return <span className={`${base} bg-[#4fd1a5]/[0.12] text-[#4fd1a5]`}>New</span>;
  if (c.status === "lost") return <span className={`${base} bg-danger/[0.12] text-danger`}>Dropped</span>;
  if (c.diff > 0) return <span className={`${base} bg-[#4fd1a5]/[0.12] text-[#4fd1a5]`}>+{c.diff}</span>;
  if (c.diff < 0) return <span className={`${base} bg-danger/[0.12] text-danger`}>−{Math.abs(c.diff)}</span>;
  return <span className={`${base} text-ink-muted`}>0</span>;
}
