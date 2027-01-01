"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CARD } from "./Card";
import { Segmented } from "./PromptsView";
import { promptHref } from "./format";
import { CheckIcon, ChevronDownIcon, CopyIcon, ExternalIcon, RefreshIcon, SparkIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_SECONDARY, FOCUS, FOCUS_INSET } from "@/components/app/features/ui";
import type { SubQuery } from "@/lib/audit/fan-out";

/* Fan-outs — the searches AI runs behind each tracked prompt, and whether
   your site has a page for each. List view to act on (copy a search, open
   your matching page); tree view to see the shape (one question → many
   searches). */

export interface FanOutGroup {
  key: string;
  question: string;
  kind: string;
  named: boolean;
  searches: SubQuery[] | null;
}

/* What kind of search it is, in plain words. */
const INTENT_LABEL: Record<string, string> = {
  evaluation: "Best-of",
  comparison: "Comparison",
  commercial: "Pricing",
  "how-to": "How-to",
  informational: "Learning",
  research: "Research",
  navigational: "Research",
};

function pathOf(url: string) {
  try {
    const u = new URL(url);
    return u.pathname === "/" ? u.hostname.replace(/^www\./, "") : u.pathname;
  } catch {
    return url;
  }
}

export function RunPredictions({ domain, again }: { domain: string; again: boolean }) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/fan-outs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain }),
      });
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error || `HTTP ${res.status}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button type="button" onClick={run} disabled={running} className={`${again ? BTN_SECONDARY : BTN_PRIMARY} disabled:opacity-60`}>
        {again ? <RefreshIcon size={15} className={running ? "animate-spin" : ""} /> : <SparkIcon size={15} />}
        {running ? "Predicting searches…" : again ? "Predict again" : "Predict searches"}
      </button>
      <p role="status" aria-live="polite" className="text-[12px] text-ink-muted">
        {running ? "Reading your site and predicting. About 20 seconds." : ""}
      </p>
      {error && (
        <p role="alert" className="text-[12px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default function FanOutView({ groups }: { groups: FanOutGroup[] }) {
  const [view, setView] = useState<"list" | "tree">("list");
  const [show, setShow] = useState<"all" | "gaps">("all");
  const [open, setOpen] = useState<Set<string>>(new Set(groups.slice(0, 2).map((g) => g.key)));
  const [copied, setCopied] = useState<string | null>(null);

  const withData = groups.filter((g) => g.searches && g.searches.length > 0);
  const gapCount = withData.reduce((s, g) => s + g.searches!.filter((q) => q.isGap).length, 0);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied((c) => (c === text ? null : c)), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const visible = (g: FanOutGroup) => (g.searches ?? []).filter((q) => show === "all" || q.isGap);

  return (
    <section aria-labelledby="fanouts-title" className={`${CARD} rr-card-in`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4 sm:px-6">
        <div>
          <h2 id="fanouts-title" className="flex items-center gap-2 text-[14px] leading-6 font-[550] text-ink">
            Searches by prompt
            <span className="rounded-full border border-white/[0.2] bg-white/[0.05] px-2 py-px text-[10px] font-[600] tracking-wide text-ink-secondary uppercase">Predicted</span>
          </h2>
          <p className="text-body-13 text-ink-muted">Predicted from your prompts by AI, then checked against your homepage and the pages your latest site check found.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Show searches"
            value={show}
            onChange={setShow}
            items={[
              { id: "all", label: "All" },
              { id: "gaps", label: "No page yet", count: gapCount },
            ]}
          />
          <Segmented
            label="View"
            value={view}
            onChange={setView}
            items={[
              { id: "list", label: "List" },
              { id: "tree", label: "Tree" },
            ]}
          />
        </div>
      </div>

      {view === "list" ? (
        <ul className="flex flex-col border-t border-white/[0.06]">
          {groups.map((g, gi) => {
            const on = open.has(g.key);
            const list = visible(g);
            const covered = (g.searches ?? []).filter((q) => !q.isGap).length;
            const total = g.searches?.length ?? 0;
            return (
              <li key={g.key} className="rr-card-in border-b border-white/[0.06] last:border-b-0" style={{ ["--i" as string]: Math.min(gi, 8) }}>
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => toggle(g.key)}
                  className={`flex w-full cursor-pointer items-center gap-3 px-5 py-3.5 text-left transition-colors duration-150 hover:bg-white/[0.025] sm:px-6 ${FOCUS_INSET}`}
                >
                  <ChevronDownIcon size={14} className={`shrink-0 text-ink-faint transition-transform duration-150 ${on ? "" : "-rotate-90"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-13 font-[500] text-ink">{g.question}</span>
                    <span className="mt-1 flex items-center gap-2 text-[11px] text-ink-muted">
                      <span className="rounded-full border border-white/[0.08] px-1.5 py-px">{g.kind}</span>
                      <span className={g.named ? "text-accent" : "text-danger"}>{g.named ? "AI names you" : "AI misses you"}</span>
                      {total > 0 && <span className="numeric">· {total} searches</span>}
                    </span>
                  </span>
                  {total > 0 ? <CoverRing covered={covered} total={total} /> : <span className="text-[12px] text-ink-faint">Not predicted yet</span>}
                </button>
                {on && total > 0 && (
                  <div className="rr-fade px-5 pb-4 sm:px-6 [--d:0ms]">
                    {list.length === 0 ? (
                      <p className="py-2 pl-7 text-body-13 text-ink-muted">Every search here has a page on your site.</p>
                    ) : (
                      <ol className="flex flex-col gap-1.5 sm:pl-7">
                        {list.map((q) => (
                          <li key={q.query} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[10px] border border-white/[0.06] bg-white/[0.015] px-3 py-2">
                            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className="shrink-0 text-ink-muted">
                              <circle cx="11" cy="11" r="7" />
                              <path d="m20 20-3.5-3.5" />
                            </svg>
                            <span className="min-w-0 flex-[1_1_calc(100%-2rem)] text-body-13 text-ink sm:flex-1">{q.query}</span>
                            <span className="rounded-full border border-white/[0.08] px-1.5 py-px text-[10px] text-ink-muted">{INTENT_LABEL[q.intent] ?? "Research"}</span>
                            {q.isGap || !q.matchedUrl ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-danger/[0.1] px-2 py-0.5 text-[11px] font-[600] text-danger">No page yet</span>
                            ) : (
                              <a
                                href={q.matchedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={q.matchReason}
                                className={`inline-flex max-w-[14rem] items-center gap-1 rounded-full bg-[#4fd1a5]/[0.1] px-2 py-0.5 text-[11px] font-[600] text-[#4fd1a5] ${FOCUS}`}
                              >
                                <CheckIcon size={11} />
                                <span className="truncate">{pathOf(q.matchedUrl)}</span>
                                <ExternalIcon size={10} className="shrink-0" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => copy(q.query)}
                              aria-label={`Copy “${q.query}”`}
                              className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-ink-muted transition-colors duration-150 hover:bg-white/[0.06] hover:text-ink ${FOCUS}`}
                            >
                              {copied === q.query ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
                            </button>
                          </li>
                        ))}
                      </ol>
                    )}
                    <Link href={promptHref(g.key)} className="mt-2 ml-7 inline-flex min-h-8 items-center text-[12px] font-[500] text-accent hover:text-accent-hover">
                      Open this prompt
                    </Link>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex flex-col gap-6 border-t border-white/[0.06] px-5 py-5 sm:px-6">
          {withData.map((g, gi) => {
            const list = visible(g);
            return (
              <div key={g.key} className="rr-card-in grid gap-3 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] md:items-center" style={{ ["--i" as string]: Math.min(gi, 8) }}>
                <div className={`relative rounded-[14px] border px-4 py-3 ${g.named ? "border-accent/30 bg-accent/[0.06]" : "border-danger/25 bg-danger/[0.05]"}`}>
                  <p className="text-body-13 font-[500] text-ink">{g.question}</p>
                  <p className="mt-1 text-[11px] text-ink-muted">{g.kind}</p>
                  <span aria-hidden className="absolute -right-3 top-1/2 hidden h-px w-3 bg-white/[0.15] md:block" />
                </div>
                <ul className="relative flex flex-col gap-1.5 border-l border-white/[0.12] pl-4">
                  {list.map((q, i) => (
                    <li key={q.query} className="rr-pop relative flex items-center gap-2" style={{ ["--d" as string]: `${120 + i * 60}ms` }}>
                      <span aria-hidden className="absolute -left-4 top-1/2 h-px w-3 bg-white/[0.15]" />
                      <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${q.isGap ? "bg-danger" : "bg-[#4fd1a5]"}`} />
                      <span className={`truncate rounded-full border px-2.5 py-1 text-[12px] ${q.isGap ? "border-danger/25 text-ink-secondary" : "border-[#4fd1a5]/25 text-ink"}`}>{q.query}</span>
                      <span className="sr-only">{q.isGap ? "(no page yet)" : "(your site has a page)"}</span>
                    </li>
                  ))}
                  {list.length === 0 && <li className="text-[12px] text-ink-muted">Every search has a page.</li>}
                </ul>
              </div>
            );
          })}
          <p className="flex flex-wrap items-center gap-4 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="h-2 w-2 rounded-full bg-[#4fd1a5]" />
              Your site has a page
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="h-2 w-2 rounded-full bg-danger" />
              No page yet: content to write
            </span>
          </p>
        </div>
      )}
    </section>
  );
}

/* Covered ÷ total as a small ring. */
function CoverRing({ covered, total }: { covered: number; total: number }) {
  const r = 13;
  const c = 2 * Math.PI * r;
  const share = total ? covered / total : 0;
  return (
    <span className="flex shrink-0 items-center gap-2">
      <svg width={32} height={32} viewBox="0 0 32 32" aria-hidden className="-rotate-90">
        <circle cx={16} cy={16} r={r} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth={4} />
        <circle
          cx={16}
          cy={16}
          r={r}
          fill="none"
          stroke={share >= 0.6 ? "#4fd1a5" : share > 0 ? "#c4c6cc" : "#e05d5d"}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={`${Math.max(0.001, share * c).toFixed(2)} ${c.toFixed(2)}`}
        />
      </svg>
      <span className="numeric text-[12px] text-ink-secondary">
        {covered}/{total}
        <span className="sr-only"> searches have a page on your site</span>
      </span>
    </span>
  );
}
