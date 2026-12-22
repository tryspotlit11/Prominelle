"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { CARD } from "./Card";
import { BrandStack } from "./Stacks";
import type { PromptRow } from "./rows";
import { pct, promptHref, shortDate } from "./format";
import { FOCUS } from "@/components/app/features/ui";
import { Icon } from "@/components/app/shell/icons";
import type { Brand } from "@/lib/report-metrics";

/* Prompts — RadarKit's prompt list with Peec's columns, cut to what
   decides something: the question and who wins it (ranking strip, in
   answer order), whether the latest answer named you, how often it does,
   your average place, and run-by-run consistency. A row opens the
   prompt's own page. */

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

type SortKey = "coverage" | "position" | "latest" | "citations";
type Show = "all" | "missing" | "named";

export default function PromptsView({ prompts, brands, you, tracking }: { prompts: PromptRow[]; brands: Brand[]; you: Brand; tracking?: { domain: string; questions: { question: string; locked: boolean }[] } }) {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const [show, setShow] = useState<Show>("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "coverage", dir: -1 });
  const byName = useMemo(() => new Map(brands.map((b) => [b.name, b])), [brands]);

  /* Stop or bring back a question (lib/tracking.ts): the next scan skips or
     asks it; its old answers stay here. */
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<{ text: string; undo?: PromptRow } | null>(null);
  const asks = useMemo(() => new Map((tracking?.questions ?? []).map((q) => [norm(q.question), q])), [tracking]);
  async function setAsked(p: PromptRow, on: boolean) {
    setBusy(p.key);
    setNote(null);
    try {
      const res = await fetch("/api/prompts/track", { method: on ? "POST" : "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain: tracking?.domain, question: p.question, topic: p.kind }) });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "That didn't work. Try again.");
      setNote(on ? { text: "Tracking it again from the next scan." } : { text: `Stopped: “${p.question}”. Old answers stay.`, undo: p });
      router.refresh();
    } catch (e) {
      setNote({ text: e instanceof Error ? e.message : "That didn't work. Try again." });
    } finally {
      setBusy(null);
    }
  }

  /* Keep the date range when opening a prompt. */
  const range = params.get("range");
  const hrefOf = (key: string) => `${promptHref(key)}${range ? `?range=${range}` : ""}`;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const val = (p: PromptRow) =>
      sort.key === "coverage"
        ? p.coverage
        : sort.key === "position"
          ? (p.avgPosition ?? 999)
          : sort.key === "latest"
            ? p.latestNamed
              ? 100 - (p.latestPlace ?? 50)
              : -1
            : p.citations;
    return prompts
      .filter((p) => (show === "all" ? true : show === "named" ? p.named > 0 : p.named === 0))
      .filter((p) => !q || p.question.toLowerCase().includes(q) || p.kind.toLowerCase().includes(q))
      .sort((a, b) => (val(a) - val(b)) * sort.dir || b.citations - a.citations);
  }, [prompts, query, show, sort]);

  const counts = {
    all: prompts.length,
    missing: prompts.filter((p) => p.named === 0).length,
    named: prompts.filter((p) => p.named > 0).length,
  };

  function exportCsv() {
    const head = ["Prompt", "Type", "Visibility rate %", "Named in", "Runs", "Avg position", "Latest answer", "Sources", "Ranking (latest answer)"];
    const lines = prompts.map((p) =>
      [
        p.question,
        p.kind,
        p.coverage.toFixed(1),
        p.named,
        p.runs,
        p.avgPosition?.toFixed(1) ?? "",
        p.latestNamed ? (p.latestPlace ? `#${p.latestPlace}` : "Named") : "Missing",
        p.citations,
        p.ranking.join(" > "),
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${you.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-prompts.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <section aria-labelledby="prompts-title" className={`${CARD} rr-card-in`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4 sm:px-6">
        <div>
          <h2 id="prompts-title" className="text-[14px] leading-6 font-[550] text-ink">
            Prompts
          </h2>
          <p className="text-body-13 text-ink-muted">Open a prompt to read every answer and see who it ranked.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">Search prompts</span>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search prompts"
              className={`min-h-9 w-48 rounded-[10px] border border-white/[0.09] bg-white/[0.03] pl-8 pr-3 text-body-13 text-ink placeholder:text-ink-faint focus:border-accent/60 ${FOCUS}`}
            />
          </label>
          <Segmented
            label="Show prompts"
            value={show}
            onChange={setShow}
            items={[
              { id: "all", label: "All", count: counts.all },
              { id: "missing", label: "Not named", count: counts.missing },
              { id: "named", label: "Named", count: counts.named },
            ]}
          />
          <button type="button" onClick={exportCsv} className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-white/[0.09] px-3 text-body-13 font-[500] text-ink-secondary transition-colors duration-150 hover:bg-white/[0.05] hover:text-ink ${FOCUS}`}>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" />
            </svg>
            Export
          </button>
        </div>
      </div>

      {note && (
        <p role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/[0.07] px-5 py-2.5 text-body-13 text-ink sm:px-6">
          {note.text}
          {note.undo && (
            <button type="button" disabled={!!busy} onClick={() => setAsked(note.undo!, true)} className={`cursor-pointer font-[550] text-accent hover:underline ${FOCUS}`}>
              Undo
            </button>
          )}
        </p>
      )}

      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[40rem] table-fixed border-collapse text-left">
          <caption className="sr-only">Prompts. Select a prompt to open its page.</caption>
          {/* Fixed widths: the question gets the room, numbers stay narrow. */}
          <colgroup>
            <col className="w-[36%]" />
            <col className="w-[13%]" />
            <col className="w-[14%]" />
            <col className="w-[10%]" />
            <col className="w-[14%]" />
            <col className="w-[6%]" />
            <col className="w-[7%]" />
          </colgroup>
          <thead>
            <tr className="border-y border-white/[0.07] bg-white/[0.015] text-[12px] text-ink-muted">
              <th scope="col" className="py-2.5 pl-5 pr-3 font-[500] sm:pl-6">Prompt</th>
              <SortTh k="latest" sort={sort} setSort={setSort}>Latest answer</SortTh>
              <SortTh k="coverage" sort={sort} setSort={setSort}>Visibility</SortTh>
              <SortTh k="position" sort={sort} setSort={setSort} align="right">Avg. position</SortTh>
              <th scope="col" className="py-2.5 pr-3 font-[500]">Runs</th>
              <SortTh k="citations" sort={sort} setSort={setSort} align="right">Sources</SortTh>
              <th scope="col" className="py-2.5 pr-3">
                <span className="sr-only">{tracking ? "Track" : "Open"}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-body-13 text-ink-muted">
                  No prompts match.
                </td>
              </tr>
            ) : (
              rows.map((p, i) => (
                <tr
                  key={p.key}
                  onClick={() => router.push(hrefOf(p.key))}
                  className="rr-card-in group cursor-pointer border-b border-white/[0.06] transition-colors duration-150 last:border-b-0 hover:bg-white/[0.025]"
                  style={{ ["--i" as string]: Math.min(i, 8) }}
                >
                  <th scope="row" className="py-3.5 pl-5 pr-4 font-normal sm:pl-6">
                    <Link
                      href={hrefOf(p.key)}
                      onClick={(e) => e.stopPropagation()}
                      title={p.question}
                      className={`line-clamp-2 rounded-sm text-body-13 font-[500] text-ink group-hover:text-accent ${FOCUS}`}
                    >
                      {p.question}
                    </Link>
                    <span className="mt-1.5 flex min-w-0 items-center gap-2.5 overflow-hidden text-[11px] text-ink-muted">
                      <span className="shrink-0 rounded-full border border-white/[0.08] px-1.5 py-px">{p.kind}</span>
                      {tracking && !asks.has(norm(p.question)) && <span className="shrink-0 text-[#e5b567]">Stopped</span>}
                      {p.ranking.length > 0 && (
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span className="shrink-0">Ranking</span>
                          <BrandStack names={p.ranking} brands={byName} you={you.name} max={5} size={16} label={false} />
                        </span>
                      )}
                    </span>
                  </th>
                  <td className="py-3.5 pr-3">
                    <span
                      className={`numeric inline-flex rounded-full px-2 py-0.5 text-[11px] font-[600] ${
                        p.latestNamed ? "bg-accent/15 text-accent" : "bg-danger/[0.1] text-danger"
                      }`}
                    >
                      {p.latestNamed ? (p.latestPlace ? `Named #${p.latestPlace}` : "Named") : "Missing"}
                    </span>
                  </td>
                  <td className="py-3.5 pr-3">
                    <span className="flex items-center gap-2.5">
                      <span aria-hidden className="block h-1.5 w-10 shrink-0 overflow-hidden rounded-full bg-white/[0.07]">
                        <span className="rr-grow-x block h-full rounded-full bg-accent" style={{ width: `${Math.max(p.coverage > 0 ? 6 : 0, p.coverage)}%` }} />
                      </span>
                      <span className={`numeric text-body-13 ${p.coverage > 0 ? "text-ink" : "text-ink-muted"}`}>{pct(p.coverage)}</span>
                    </span>
                  </td>
                  <td className="numeric py-3.5 pr-3 text-right text-body-13 text-ink-secondary">{p.avgPosition ? `#${p.avgPosition.toFixed(1)}` : "—"}</td>
                  <td className="py-3.5 pr-3">
                    <RunDots trend={p.trend} named={p.named} runs={p.runs} />
                  </td>
                  <td className="numeric py-3.5 pr-3 text-right text-body-13 text-ink-secondary">{p.citations}</td>
                  <td className="py-3.5 pr-3 text-right text-ink-faint transition-colors duration-150 group-hover:text-ink">
                    {!tracking || asks.get(norm(p.question))?.locked ? (
                      <Icon name="chevronRight" size={16} className="ml-auto" />
                    ) : (
                      <button
                        type="button"
                        disabled={!!busy}
                        onClick={(e) => {
                          e.stopPropagation();
                          void setAsked(p, !asks.has(norm(p.question)));
                        }}
                        aria-label={`${asks.has(norm(p.question)) ? "Stop tracking" : "Track again"}: ${p.question}`}
                        title={asks.has(norm(p.question)) ? "Scans ask this every time. Stop it to free a place." : "No scan asks this now."}
                        className={`min-h-8 cursor-pointer rounded-md px-1.5 text-[12px] text-ink-muted hover:text-ink hover:underline disabled:opacity-50 ${FOCUS}`}
                      >
                        {asks.has(norm(p.question)) ? "Stop" : "Track"}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="border-t border-white/[0.06] px-5 py-3 text-[12px] text-ink-muted sm:px-6">
        Showing {rows.length} of {prompts.length} prompts. Ranking shows who the latest answer named, in its order.
      </p>
    </section>
  );
}

/* One dot per run, oldest → newest: filled = named. "2/3" next to it. */
export function RunDots({ trend, named, runs }: { trend: { date: string; named: boolean; place: number | null }[]; named: number; runs: number }) {
  return (
    <span className="flex items-center gap-2" title={trend.map((t) => `${shortDate(t.date)}: ${t.named ? (t.place ? `#${t.place}` : "named") : "not named"}`).join("\n")}>
      <span aria-hidden className="flex items-center gap-1">
        {trend.map((t, i) => (
          <span
            key={i}
            className={`rr-pop h-2 w-2 rounded-full ${t.named ? "bg-accent shadow-[0_0_8px_-1px_rgb(255_255_255/0.7)]" : "border border-white/[0.18]"}`}
            style={{ ["--d" as string]: `${200 + i * 60}ms` }}
          />
        ))}
      </span>
      <span className="numeric text-[12px] text-ink-muted">
        {named}/{runs}
      </span>
      <span className="sr-only">
        Named in {named} of {runs} runs
      </span>
    </span>
  );
}

function SortTh({
  k,
  sort,
  setSort,
  align = "left",
  children,
}: {
  k: SortKey;
  sort: { key: SortKey; dir: 1 | -1 };
  setSort: (s: { key: SortKey; dir: 1 | -1 }) => void;
  align?: "left" | "right";
  children: ReactNode;
}) {
  const on = sort.key === k;
  /* Position sorts best-first (ascending) by default; everything else descending. */
  const firstDir: 1 | -1 = k === "position" ? 1 : -1;
  return (
    <th scope="col" aria-sort={on ? (sort.dir === 1 ? "ascending" : "descending") : "none"} className={`py-2 pr-3 font-[500] ${align === "right" ? "text-right" : ""}`}>
      <button
        type="button"
        onClick={() => setSort({ key: k, dir: on ? ((-sort.dir) as 1 | -1) : firstDir })}
        className={`inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-md transition-colors duration-150 hover:text-ink ${on ? "text-ink" : ""} ${FOCUS}`}
      >
        {children}
        <span aria-hidden className={`text-[10px] ${on ? "opacity-100" : "opacity-30"}`}>
          {on && sort.dir === 1 ? "▲" : "▼"}
        </span>
      </button>
    </th>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  onChange,
  items,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  items: { id: T; label: string; count?: number }[];
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-[10px] border border-white/[0.08] bg-white/[0.02] p-0.5">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          aria-pressed={value === it.id}
          onClick={() => onChange(it.id)}
          className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-[500] transition-colors duration-150 ${
            value === it.id ? "bg-white/[0.08] text-ink" : "text-ink-muted hover:text-ink"
          } ${FOCUS}`}
        >
          {it.label}
          {it.count !== undefined && <span className="numeric text-ink-faint">{it.count}</span>}
        </button>
      ))}
    </div>
  );
}
