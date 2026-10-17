"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Favicon from "@/components/home/Favicon";
import { BTN_PRIMARY, BTN_QUIET, FOCUS } from "@/components/app/features/ui";
import { MAX_BASELINES, type Baseline, type ContentPiece } from "@/lib/content/types";
import { StepFooter } from "./Focus";
import { Switch } from "./ui";

/* Step 2 of 3 · Pick the pages to learn from (RadarKit's "Select baseline
   articles"). Ours are the pages ChatGPT itself cites for this question,
   then pages it cites for the brand's related questions, then any the
   person adds. The best six are pre-picked; every row shows the real logo,
   words, type and headings so the choice is informed. */

type Tab = "all" | "cited" | "related" | "custom";

export default function SourcesStep({
  piece,
  busy,
  onCreate,
  onPiece,
}: {
  piece: ContentPiece;
  busy: boolean;
  onCreate: (selected: string[]) => void;
  onPiece: (p: ContentPiece) => void;
}) {
  const all = piece.research?.baselines ?? [];
  const [picked, setPicked] = useState<Set<string>>(() => new Set(all.filter((b) => b.selected).map((b) => b.url)));
  const [tab, setTab] = useState<Tab>("all");
  const [url, setUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const counts = useMemo(
    () => ({
      all: all.length,
      cited: all.filter((b) => b.source === "cited").length,
      related: all.filter((b) => b.source === "related").length,
      custom: all.filter((b) => b.source === "custom").length,
    }),
    [all],
  );
  const rows = tab === "all" ? all : all.filter((b) => b.source === tab);
  const full = picked.size >= MAX_BASELINES;

  const toggle = (b: Baseline) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(b.url)) n.delete(b.url);
      else if (n.size < MAX_BASELINES) n.add(b.url);
      return n;
    });

  const add = async () => {
    if (!url.trim() || adding) return;
    setAdding(true);
    setError("");
    try {
      const res = await fetch(`/api/content/${piece.id}/sources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't add that page.");
      const next = data.piece as ContentPiece;
      onPiece(next);
      const added = next.research?.baselines.find((x) => x.source === "custom" && !all.some((a) => a.url === x.url));
      if (added?.selected) setPicked((s) => new Set(s).add(added.url));
      setUrl("");
      setTab("custom");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't add that page.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[42rem]">
          <h1 className="text-[24px] leading-tight font-[600] text-ink">Pick the pages to learn from</h1>
          <p className="mt-1.5 text-body-13 text-ink-muted">
            We study them to shape yours: what they cover, the words they use, how long they run. Pages ChatGPT cites for this question come first.
          </p>
        </div>
        <div className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1.5" aria-label={`${picked.size} of ${MAX_BASELINES} selected`}>
          <span className="flex gap-1" aria-hidden>
            {Array.from({ length: MAX_BASELINES }, (_, i) => (
              <span key={i} className={`h-1.5 w-4 rounded-full transition-colors ${i < picked.size ? "bg-spot" : "bg-white/[0.12]"}`} />
            ))}
          </span>
          <span className="numeric text-[12px] font-[600] text-ink">
            {picked.size}
            <span className="text-ink-faint"> / {MAX_BASELINES}</span>
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" className="inline-flex rounded-[12px] border border-white/[0.08] bg-white/[0.02] p-1">
          {(
            [
              ["all", "All"],
              ["cited", "Cited by ChatGPT"],
              ["related", "Related"],
              ["custom", "Custom"],
            ] as const
          ).map(([t, label]) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-[9px] px-3 text-[12px] font-[550] transition-colors ${FOCUS} ${
                tab === t ? "bg-white/[0.09] text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              {t === "cited" && <Favicon domain="chatgpt.com" size={12} className="!rounded-full" />}
              {label}
              <span className="numeric text-ink-faint">{counts[t]}</span>
            </button>
          ))}
        </div>
        <form
          className="flex w-full items-center gap-2 sm:w-auto"
          onSubmit={(e) => {
            e.preventDefault();
            void add();
          }}
        >
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Add a page: https://…"
            aria-label="Add a page to learn from"
            className="h-9 min-w-0 flex-1 rounded-[10px] border border-white/[0.09] bg-white/[0.02] px-3 text-body-13 text-ink placeholder:text-ink-faint focus:border-accent/50 focus:outline-none sm:w-64"
          />
          <button type="submit" disabled={adding || !url.trim()} className={`${BTN_QUIET} border border-white/[0.09] disabled:opacity-40`}>
            {adding ? "Reading…" : "+ Add"}
          </button>
        </form>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-body-13 text-danger">
          {error}
        </p>
      )}

      <div className="mt-4 overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.015]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.07] text-[10px] font-[600] tracking-[0.1em] text-ink-faint uppercase">
                <th className="w-20 px-4 py-3">Include</th>
                <th className="w-12 px-2 py-3">Pos.</th>
                <th className="px-2 py-3">Page</th>
                <th className="w-24 px-2 py-3 text-right">Words</th>
                <th className="w-32 px-2 py-3">Type</th>
                <th className="w-24 px-4 py-3 text-right">Headings</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => {
                const on = picked.has(b.url);
                const pos = all.indexOf(b) + 1;
                return (
                  <tr key={b.url} className={`border-b border-white/[0.05] transition-colors last:border-b-0 ${on ? "bg-spot/[0.035]" : "hover:bg-white/[0.02]"}`}>
                    <td className="px-4 py-3.5 align-top">
                      <span title={!on && full ? `Up to ${MAX_BASELINES} pages` : undefined}>
                        <Switch checked={on} onChange={() => toggle(b)} label={`Learn from ${b.domain}`} />
                      </span>
                    </td>
                    <td className="numeric px-2 py-3.5 align-top text-[12px] text-ink-faint">{pos}</td>
                    <td className="px-2 py-3.5">
                      <a href={b.url} target="_blank" rel="noopener noreferrer" className={`group inline-flex max-w-full items-center gap-2 rounded ${FOCUS}`}>
                        <Favicon domain={b.domain} size={16} />
                        <span className="truncate text-[12px] text-ink-muted group-hover:text-accent">{b.url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 70)}</span>
                        <span aria-hidden className="text-[11px] text-ink-faint">↗</span>
                      </a>
                      <p className="mt-1 line-clamp-1 text-body-13 font-[550] text-ink">{b.title}</p>
                      {b.description && <p className="mt-0.5 line-clamp-1 text-[12px] text-ink-muted">{b.description}</p>}
                      <span className="mt-1.5 inline-flex items-center gap-1.5">
                        {b.source === "cited" ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[rgb(214_227_255/0.25)] bg-[rgb(214_227_255/0.06)] px-2 py-0.5 text-[10px] font-[600] text-[rgb(214_227_255)]">
                            <Favicon domain="chatgpt.com" size={11} className="!rounded-full" /> Cited {b.cited}×
                          </span>
                        ) : b.source === "related" ? (
                          <span className="rounded-full border border-white/[0.1] px-2 py-0.5 text-[10px] font-[600] text-ink-muted">Cited for related questions</span>
                        ) : (
                          <span className="rounded-full border border-spot/30 px-2 py-0.5 text-[10px] font-[600] text-spot">Added by you</span>
                        )}
                      </span>
                    </td>
                    <td className="numeric px-2 py-3.5 text-right align-top text-[13px] text-ink-secondary">{b.words.toLocaleString("en-US")}</td>
                    <td className="px-2 py-3.5 align-top">
                      <span className="rounded-full border border-white/[0.1] bg-white/[0.03] px-2 py-0.5 text-[11px] text-ink-secondary">{b.type}</span>
                    </td>
                    <td className="numeric px-4 py-3.5 text-right align-top text-[13px] text-ink-secondary">
                      <span className="text-ink-faint">H </span>
                      {b.headings.length}
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-body-13 text-ink-muted">
                    {tab === "custom" ? "Add a page above: a competitor's article you rate, an industry guide." : "No pages here."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <StepFooter
        left={
          <span className={picked.size ? "text-ink-secondary" : "text-danger"}>
            {picked.size ? `✓ ${picked.size} ${picked.size === 1 ? "page" : "pages"} selected for analysis` : "Pick at least one page"}
          </span>
        }
      >
        <Link href="/app/content" className={BTN_QUIET}>
          Back to list
        </Link>
        <button type="button" disabled={busy || picked.size === 0} onClick={() => onCreate([...picked])} className={`${BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-50`}>
          {busy ? "Starting…" : "Create outline ›"}
        </button>
      </StepFooter>
    </div>
  );
}
