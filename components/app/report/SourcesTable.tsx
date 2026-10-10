"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import Favicon from "@/components/home/Favicon";
import SourceTag, { sourceStatus, type SourceStatus } from "./SourceTag";
import { CARD } from "./Card";
import { KIND_COLOR, KIND_HOW, KIND_NAME } from "./palette";
import { pct, promptHref, shortDate } from "./format";
import { ArrowRightIcon, ChevronDownIcon, ExternalIcon } from "@/components/app/features/icons";
import { FOCUS, LINK } from "@/components/app/features/ui";
import { isGap, type CitationStat, type DomainStat, type SourceKind } from "@/lib/report-metrics";

/* Sources — Peec's Domains · Pages · Gaps split with RadarKit's filters
   that are really actions: your own site (protect it), sites that mention
   you (nurture), competitor sites (learn from them), and gaps (get on
   them, best first by gap score). Domains expand to their pages, and every
   page shows which prompts read it. */

type Tab = "domains" | "pages" | "gaps";
type Filter = "all" | SourceStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "owned", label: "Your site" },
  { id: "mentions", label: "Mention you" },
  { id: "competitor", label: "Competitor sites" },
  { id: "gap", label: "Gaps" },
];

export default function SourcesTable({
  domains,
  pages,
  prompts,
  initialTab = "domains",
}: {
  domains: DomainStat[];
  pages: CitationStat[];
  /** prompt key → question, for the prompt pills. */
  prompts: Record<string, string>;
  initialTab?: Tab;
}) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());

  const statusOf = (s: { kind: SourceKind; mentionsYou: boolean }) => sourceStatus(s.kind, s.mentionsYou);
  const gaps = useMemo(() => domains.filter(isGap).sort((a, b) => b.gapScore - a.gapScore || b.cited - a.cited), [domains]);
  const pagesOf = useMemo(() => {
    const m = new Map<string, CitationStat[]>();
    for (const p of pages) m.set(p.domain, [...(m.get(p.domain) ?? []), p]);
    return m;
  }, [pages]);

  const q = query.trim().toLowerCase();
  const match = (s: string) => !q || s.toLowerCase().includes(q);
  const base = tab === "pages" ? pages : tab === "gaps" ? gaps : domains;
  const count = (f: Filter) =>
    (base as (DomainStat | CitationStat)[]).filter((r) => f === "all" || statusOf(r) === f).length;

  const domainRows = domains.filter((d) => (filter === "all" || statusOf(d) === filter) && match(d.domain));
  const pageRows = pages.filter((p) => (filter === "all" || statusOf(p) === filter) && (match(p.title) || match(p.url)));
  const gapRows = gaps.filter((d) => match(d.domain));
  const rows = tab === "domains" ? domainRows : tab === "pages" ? pageRows : gapRows;
  const maxCited = Math.max(1, ...domains.map((d) => d.cited));

  function toggle(domain: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(domain)) next.delete(domain);
      else next.add(domain);
      return next;
    });
  }

  function exportCsv() {
    const lines =
      tab === "pages"
        ? [
            ["Page", "URL", "Site", "Type", "Status", "Cited", "Prompts", "First seen", "Last seen"],
            ...pageRows.map((p) => [p.title, p.url, p.domain, KIND_NAME[p.kind], statusOf(p), p.cited, p.prompts, p.firstSeen, p.lastSeen]),
          ]
        : [
            ["Site", "Type", "Status", "Cited", "Share %", "Pages", "Prompts", "Gap score"],
            ...(tab === "gaps" ? gapRows : domainRows).map((d) => [d.domain, KIND_NAME[d.kind], statusOf(d), d.cited, d.share.toFixed(1), d.pages, d.prompts, isGap(d) ? d.gapScore : ""]),
          ];
    const csv = lines.map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `sources-${tab}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const tabs: { id: Tab; label: string; n: number }[] = [
    { id: "domains", label: "Sites", n: domains.length },
    { id: "pages", label: "Pages", n: pages.length },
    { id: "gaps", label: "Gaps", n: gaps.length },
  ];

  return (
    <section aria-labelledby="sources-table-title" className={`${CARD} rr-card-in`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6">
        <div>
          <h2 id="sources-table-title" className="text-[14px] leading-6 font-[550] text-ink">
            Every source
          </h2>
          <p className="text-body-13 text-ink-muted">
            {tab === "gaps" ? "Sites AI trusts that don't mention you yet, best first." : "Every site and page AI read for these answers."}
          </p>
        </div>
        <div role="tablist" aria-label="Sources view" className="flex gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => (setTab(t.id), setFilter("all"))}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-body-13 font-[500] transition-colors duration-150 ${
                tab === t.id ? "bg-accent/[0.16] text-accent ring-1 ring-accent/35" : "text-ink-secondary ring-1 ring-white/[0.08] hover:bg-white/[0.04] hover:text-ink"
              } ${FOCUS}`}
            >
              {t.label}
              <span className={`numeric rounded-full px-1.5 text-[11px] ${tab === t.id ? "bg-accent/20" : "bg-white/[0.06] text-ink-muted"}`}>{t.n}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-4 sm:px-6">
        {tab !== "gaps" ? (
          <div role="group" aria-label="Filter sources" className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => {
              const n = count(f.id);
              const on = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(f.id)}
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-[9px] border px-2.5 text-[12px] font-[500] transition-colors duration-150 ${
                    on ? "border-white/[0.16] bg-white/[0.08] text-ink" : "border-white/[0.07] text-ink-muted hover:text-ink"
                  } ${FOCUS}`}
                >
                  {f.label}
                  <span className="numeric text-ink-faint">{n}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-[12px] text-ink-muted">Gap score = how often AI cites the site, across how many prompts, and how reachable that kind of site is.</p>
        )}
        <div className="flex items-center gap-2">
          <label className="relative">
            <span className="sr-only">Search sources</span>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tab === "pages" ? "Search pages" : "Search sites"}
              className={`min-h-9 w-44 rounded-[10px] border border-white/[0.09] bg-white/[0.03] pl-8 pr-3 text-body-13 text-ink placeholder:text-ink-faint focus:border-accent/60 ${FOCUS}`}
            />
          </label>
          <button type="button" onClick={exportCsv} className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-white/[0.09] px-3 text-body-13 font-[500] text-ink-secondary transition-colors duration-150 hover:bg-white/[0.05] hover:text-ink ${FOCUS}`}>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" />
            </svg>
            Export
          </button>
        </div>
      </div>

      <div className="relative overflow-x-auto">
        {tab === "domains" && (
          <table className="w-full min-w-[52rem] border-collapse text-left">
            <caption className="sr-only">Cited sites. Expand a site to see its pages.</caption>
            <thead>
              <tr className="border-y border-white/[0.07] bg-white/[0.015] text-[12px] text-ink-muted">
                <th scope="col" className="py-2.5 pl-5 pr-3 font-[500] sm:pl-6">Site</th>
                <th scope="col" className="py-2.5 pr-3 font-[500]">Type</th>
                <th scope="col" className="py-2.5 pr-3 font-[500]">Cited</th>
                <th scope="col" className="py-2.5 pr-3 text-right font-[500]">Pages</th>
                <th scope="col" className="py-2.5 pr-3 text-right font-[500]">Prompts</th>
                <th scope="col" className="py-2.5 pr-5 text-right font-[500] sm:pr-6">Status</th>
              </tr>
            </thead>
            <tbody>
              {domainRows.map((d, i) => {
                const on = open.has(d.domain);
                const list = pagesOf.get(d.domain) ?? [];
                return (
                  <Fragment key={d.domain}>
                    <tr className="rr-card-in border-b border-white/[0.06] transition-colors duration-150 hover:bg-white/[0.025]" style={{ ["--i" as string]: Math.min(i, 8) }}>
                      <th scope="row" className="py-3 pl-5 pr-3 font-normal sm:pl-6">
                        <button
                          type="button"
                          aria-expanded={on}
                          onClick={() => toggle(d.domain)}
                          className={`flex min-w-0 cursor-pointer items-center gap-2.5 rounded-md text-left ${FOCUS}`}
                        >
                          <ChevronDownIcon size={14} className={`shrink-0 text-ink-faint transition-transform duration-150 ${on ? "" : "-rotate-90"}`} />
                          <Favicon domain={d.domain} size={18} />
                          <span className="truncate text-body-13 font-[500] text-ink">{d.domain}</span>
                        </button>
                      </th>
                      <td className="py-3 pr-3">
                        <TypePill kind={d.kind} />
                      </td>
                      <td className="py-3 pr-3">
                        <span className="flex items-center gap-2.5">
                          <span aria-hidden className="block h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.07]">
                            <span className="rr-grow-x block h-full rounded-full" style={{ width: `${(d.cited / maxCited) * 100}%`, background: KIND_COLOR[d.kind] }} />
                          </span>
                          <span className="numeric text-body-13 text-ink">×{d.cited}</span>
                          <span className="numeric text-[12px] text-ink-muted">{pct(d.share)}</span>
                        </span>
                      </td>
                      <td className="numeric py-3 pr-3 text-right text-body-13 text-ink-secondary">{d.pages}</td>
                      <td className="numeric py-3 pr-3 text-right text-body-13 text-ink-secondary">{d.prompts}</td>
                      <td className="py-3 pr-5 text-right sm:pr-6">
                        <SourceTag status={statusOf(d)} />
                      </td>
                    </tr>
                    {on && (
                      <tr className="border-b border-white/[0.06] bg-white/[0.012]">
                        <td colSpan={6} className="px-5 py-3 sm:px-6">
                          <p className="mb-2 pl-6 text-[12px] text-ink-muted">
                            {list.length} {list.length === 1 ? "page" : "pages"} cited on {d.domain}
                          </p>
                          <ul className="flex flex-col gap-2 pl-6">
                            {list.map((p) => (
                              <PageLine key={p.url} p={p} prompts={prompts} />
                            ))}
                          </ul>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        )}

        {tab === "pages" && (
          <table className="w-full min-w-[56rem] border-collapse text-left">
            <caption className="sr-only">Cited pages</caption>
            <thead>
              <tr className="border-y border-white/[0.07] bg-white/[0.015] text-[12px] text-ink-muted">
                <th scope="col" className="py-2.5 pl-5 pr-3 font-[500] sm:pl-6">Page</th>
                <th scope="col" className="py-2.5 pr-3 font-[500]">Type</th>
                <th scope="col" className="py-2.5 pr-3 text-right font-[500]">Cited</th>
                <th scope="col" className="py-2.5 pr-3 font-[500]">Read for</th>
                <th scope="col" className="py-2.5 pr-3 text-right font-[500]">Last seen</th>
                <th scope="col" className="py-2.5 pr-5 text-right font-[500] sm:pr-6">Status</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((p, i) => (
                <tr key={p.url} className="rr-card-in border-b border-white/[0.06] transition-colors duration-150 hover:bg-white/[0.025]" style={{ ["--i" as string]: Math.min(i, 8) }}>
                  <th scope="row" className="max-w-[24rem] py-3 pl-5 pr-3 font-normal sm:pl-6">
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className={`flex min-w-0 items-center gap-2.5 rounded-md ${FOCUS}`}>
                      <Favicon domain={p.domain} size={18} />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 text-body-13 font-[500] text-ink hover:text-accent">
                          <span className="truncate">{p.title}</span>
                          <ExternalIcon size={11} className="shrink-0 text-ink-faint" />
                        </span>
                        <span className="block truncate text-[12px] text-ink-muted">{p.domain}</span>
                      </span>
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </th>
                  <td className="py-3 pr-3">
                    <TypePill kind={p.kind} />
                  </td>
                  <td className="numeric py-3 pr-3 text-right text-body-13 text-ink">×{p.cited}</td>
                  <td className="py-3 pr-3">
                    <PromptPills keys={p.promptKeys} prompts={prompts} />
                  </td>
                  <td className="numeric py-3 pr-3 text-right text-[12px] text-ink-muted">{shortDate(p.lastSeen)}</td>
                  <td className="py-3 pr-5 text-right sm:pr-6">
                    <SourceTag status={statusOf(p)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "gaps" && (
          <table className="w-full min-w-[52rem] border-collapse text-left">
            <caption className="sr-only">Gaps: cited sites that don&apos;t mention you, by gap score</caption>
            <thead>
              <tr className="border-y border-white/[0.07] bg-white/[0.015] text-[12px] text-ink-muted">
                <th scope="col" className="py-2.5 pl-5 pr-3 font-[500] sm:pl-6">Site</th>
                <th scope="col" className="py-2.5 pr-3 font-[500]">Gap score</th>
                <th scope="col" className="py-2.5 pr-3 text-right font-[500]">Cited</th>
                <th scope="col" className="py-2.5 pr-3 text-right font-[500]">Prompts</th>
                <th scope="col" className="py-2.5 pr-5 font-[500] sm:pr-6">How to get on it</th>
              </tr>
            </thead>
            <tbody>
              {gapRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-body-13 text-ink-muted">
                    No gaps. Every cited site already mentions you.
                  </td>
                </tr>
              ) : (
                gapRows.map((d, i) => (
                  <tr key={d.domain} className="rr-card-in border-b border-white/[0.06] transition-colors duration-150 hover:bg-white/[0.025]" style={{ ["--i" as string]: Math.min(i, 8) }}>
                    <th scope="row" className="py-3 pl-5 pr-3 font-normal sm:pl-6">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="numeric w-5 text-[12px] text-ink-muted">{i + 1}</span>
                        <Favicon domain={d.domain} size={18} />
                        <span className="min-w-0">
                          <span className="block truncate text-body-13 font-[500] text-ink">{d.domain}</span>
                          <span className="block text-[11px] text-ink-muted">{KIND_NAME[d.kind]}</span>
                        </span>
                      </span>
                    </th>
                    <td className="py-3 pr-3">
                      <span className="flex items-center gap-2.5">
                        <span aria-hidden className="block h-1.5 w-20 overflow-hidden rounded-full bg-white/[0.07]">
                          <span
                            className="rr-grow-x block h-full rounded-full"
                            style={{ width: `${d.gapScore}%`, background: d.gapScore >= 70 ? "#e0795a" : d.gapScore >= 40 ? "#b4b4ba" : "#6b6b73" }}
                          />
                        </span>
                        <span className="numeric text-body-13 font-[550] text-ink">{d.gapScore}</span>
                      </span>
                    </td>
                    <td className="numeric py-3 pr-3 text-right text-body-13 text-ink-secondary">×{d.cited}</td>
                    <td className="numeric py-3 pr-3 text-right text-body-13 text-ink-secondary">{d.prompts}</td>
                    <td className="max-w-[22rem] py-3 pr-5 text-[12px] leading-5 text-ink-secondary sm:pr-6">{KIND_HOW[d.kind]}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {rows.length === 0 && tab !== "gaps" && <p className="px-6 py-10 text-center text-body-13 text-ink-muted">No sources match.</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3 text-[12px] text-ink-muted sm:px-6">
        <span>
          Showing {rows.length} of {base.length}
        </span>
        {tab === "gaps" && gapRows.length > 0 && (
          <Link href="/app/fix" className={`inline-flex min-h-8 items-center gap-1.5 text-body-13 ${LINK}`}>
            Turn gaps into fixes
            <ArrowRightIcon size={13} />
          </Link>
        )}
      </div>
    </section>
  );
}

function TypePill({ kind }: { kind: SourceKind }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.08] px-2 py-0.5 text-[11px] font-[500] text-ink-secondary">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: KIND_COLOR[kind] }} />
      {KIND_NAME[kind]}
    </span>
  );
}

function PromptPills({ keys, prompts, max = 2 }: { keys: string[]; prompts: Record<string, string>; max?: number }) {
  return (
    <span className="flex flex-wrap items-center gap-1">
      {keys.slice(0, max).map((k) => (
        <Link
          key={k}
          href={promptHref(k)}
          title={prompts[k]}
          className={`max-w-[11rem] truncate rounded-full border border-white/[0.08] bg-white/[0.02] px-2 py-0.5 text-[11px] text-ink-secondary transition-colors duration-150 hover:border-accent/40 hover:text-accent ${FOCUS}`}
        >
          {prompts[k] ?? k}
        </Link>
      ))}
      {keys.length > max && <span className="numeric text-[11px] text-ink-muted">+{keys.length - max}</span>}
    </span>
  );
}

function PageLine({ p, prompts }: { p: CitationStat; prompts: Record<string, string> }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <a href={p.url} target="_blank" rel="noopener noreferrer" className={`flex min-w-0 max-w-[28rem] items-center gap-1.5 rounded-sm text-body-13 text-ink hover:text-accent ${FOCUS}`}>
        <span className="truncate">{p.title}</span>
        <ExternalIcon size={11} className="shrink-0 text-ink-faint" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <span className="numeric text-[11px] text-ink-muted">×{p.cited}</span>
      <PromptPills keys={p.promptKeys} prompts={prompts} max={3} />
    </li>
  );
}
