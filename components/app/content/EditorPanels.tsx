"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import Favicon from "@/components/home/Favicon";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS, formatDate } from "@/components/app/features/ui";
import type { BlockEdit, LinkEdit } from "@/lib/content/ai";
import { SHOP_FACT, phraseCovered, type ContentCheck, type ContentScore } from "@/lib/content/checks";
import { extractFaq, faqJsonLd, splitBlocks } from "@/lib/content/markdown";
import type { PageProof } from "@/lib/content/proof";
import type { TrackingState } from "@/lib/tracking";
import TrackingNote from "@/components/app/moves/TrackingNote";
import type { ContentMeta, ContentPiece, FaqItem, Research } from "@/lib/content/types";
import { Gauge, Pill, Switch, Tabs } from "./ui";

/* The editor's right panel (RadarKit's Optimization · GEO · Outline),
   plus Publish, which RadarKit doesn't have: once live, every scan says
   whether ChatGPT now names the brand or cites the page. */

const BOX = "rounded-[14px] border border-white/[0.07] bg-white/[0.02] p-3.5";
const H = "text-[10px] font-[600] tracking-[0.12em] text-ink-faint uppercase";

/* ── Optimization ──────────────────────────────────────────────────── */

export type Review =
  | { kind: "idle" }
  | { kind: "loading"; what: "optimize" | "links" }
  | { kind: "optimize"; edits: (BlockEdit & { keep: boolean })[] }
  | { kind: "links"; links: (LinkEdit & { keep: boolean })[] };

export function OptimizationPanel({
  score,
  projected,
  research,
  review,
  setReview,
  busy,
  onOptimize,
  onLinks,
  onApply,
  onView,
  onFix,
  onCopy,
  onDownload,
  onSimplify,
}: {
  score: ContentScore;
  /** the score with the kept suggestions applied */
  projected: number | null;
  research: Research | null;
  review: Review;
  setReview: Dispatch<SetStateAction<Review>>;
  busy: string | null;
  onOptimize: () => void;
  onLinks: () => void;
  onApply: () => void;
  onView: (i: number) => void;
  onFix: (ids?: string[]) => void;
  onCopy: () => void;
  onDownload: () => void;
  /** rewrite the page in plainer words (Readability) */
  onSimplify: () => void;
}) {
  const [details, setDetails] = useState(false);
  const [tab, setTab] = useState<"terms" | "topics" | "entities">("terms");
  const [q, setQ] = useState("");
  /* the loading steps advance while the AI works */
  const [tick, setTick] = useState(0);
  const loading = review.kind === "loading";
  useEffect(() => {
    if (!loading) return setTick(0);
    const t = setInterval(() => setTick((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, [loading]);
  const fixable = score.checks.filter((c) => c.fix && c.status !== "pass");
  const [lo, hi] = score.wordRange;
  const wordsTone = score.words < lo ? "warn" : score.words > hi * 1.25 ? "warn" : "good";
  const bench = research?.benchmark;

  if (review.kind === "loading") {
    const steps =
      review.what === "optimize"
        ? ["Reading your sections", "Comparing with the pages ChatGPT cites", "Finding missing terms and entities", "Writing small, natural edits"]
        : ["Reading your paragraphs", "Matching phrases to your own pages"];
    const at = Math.min(tick, steps.length - 1);
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="relative">
          <span aria-hidden className="rk-halo absolute inset-[-18%] rounded-full" />
          <Gauge score={score.score} avg={bench?.avg} top={bench?.top} />
        </div>
        <p className="rounded-full border border-spot/25 bg-spot/[0.06] px-3 py-1 text-[12px] text-spot">
          {review.what === "optimize" ? "Analyzing your content…" : "Finding the best places to link…"}
        </p>
        <ol className="w-full text-left" aria-live="polite">
          {steps.map((s, i) => (
            <li key={s} className={`flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-body-13 transition-colors duration-500 ${i < at ? "text-ink-muted" : i === at ? "bg-white/[0.03] text-ink" : "text-ink-faint"}`}>
              {i < at ? (
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-spot/80 text-[9px] text-[#1a1408]">✓</span>
              ) : i === at ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/15 border-t-spot" />
              ) : (
                <span className="h-3.5 w-3.5 rounded-full border border-white/15" />
              )}
              {s}
            </li>
          ))}
        </ol>
        <style>{`.rk-halo{background:conic-gradient(from 0deg,transparent 0 70%,rgb(236 208 140/.35) 85%,transparent 100%);filter:blur(10px);animation:rk-spin 2.4s linear infinite}@keyframes rk-spin{to{transform:rotate(1turn)}}@media (prefers-reduced-motion:reduce){.rk-halo{animation:none;opacity:.4}}`}</style>
      </div>
    );
  }

  if (review.kind === "optimize" || review.kind === "links") {
    const items = review.kind === "optimize" ? review.edits : review.links;
    const kept = items.filter((x) => x.keep).length;
    const toggle = (i: number) =>
      setReview((r) =>
        r.kind === "optimize"
          ? { kind: "optimize", edits: r.edits.map((e, j) => (j === i ? { ...e, keep: !e.keep } : e)) }
          : r.kind === "links"
            ? { kind: "links", links: r.links.map((e, j) => (j === i ? { ...e, keep: !e.keep } : e)) }
            : r,
      );
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-body-13 font-[600] text-ink">
            <span className="flex h-6 w-6 items-center justify-center rounded-[7px] bg-spot/15 text-spot">{review.kind === "optimize" ? "✦" : "⛓"}</span>
            {review.kind === "optimize" ? "Auto-Optimize" : "Auto-insert links"}
          </p>
          <button type="button" onClick={() => setReview({ kind: "idle" })} aria-label="Close" className={`h-7 w-7 rounded-[7px] text-ink-muted hover:text-ink ${FOCUS}`}>
            ×
          </button>
        </div>
        {review.kind === "optimize" ? (
          <Gauge score={projected ?? score.score} avg={bench?.avg} top={bench?.top} size={150} />
        ) : (
          <p className="rounded-[12px] border border-white/[0.07] bg-white/[0.02] p-3 text-[12px] leading-relaxed text-ink-muted">
            Links from phrases already in the page to your own pages. Readers and AI follow them to the rest of your site; nothing else changes.
          </p>
        )}
        <div className={`grid gap-2 text-center ${review.kind === "optimize" ? "grid-cols-3" : "grid-cols-2"}`}>
          {review.kind === "optimize" && (
            <div className="rounded-[10px] border border-spot/25 bg-spot/[0.05] p-2">
              <p className={H}>Score boost</p>
              <p className={`numeric mt-1 text-[13px] font-[600] ${(projected ?? score.score) > score.score ? "text-spot" : "text-ink-muted"}`}>
                {score.score} → {projected ?? score.score}
                {(projected ?? score.score) !== score.score && <span className="ml-1 text-[11px]">({(projected ?? 0) > score.score ? "+" : ""}{(projected ?? 0) - score.score})</span>}
              </p>
            </div>
          )}
          <div className="rounded-[10px] border border-white/[0.07] p-2">
            <p className={H}>{review.kind === "optimize" ? "Sections" : "Paragraphs"}</p>
            <p className="numeric mt-1 text-[13px] font-[600] text-ink">{kept}</p>
          </div>
          <div className="rounded-[10px] border border-white/[0.07] p-2">
            <p className={H}>{review.kind === "optimize" ? "Terms added" : "Links added"}</p>
            <p className="numeric mt-1 text-[13px] font-[600] text-ink">
              {review.kind === "optimize" ? review.edits.filter((e) => e.keep).reduce((n, e) => n + e.adds.length, 0) : kept}
            </p>
          </div>
        </div>
        {items.length === 0 ? (
          <p className="rounded-[12px] border border-white/[0.07] p-4 text-center text-body-13 text-ink-muted">
            {review.kind === "optimize" ? "Nothing worth changing: the page already covers what the cited pages cover." : "No natural places to link your pages."}
          </p>
        ) : (
          <>
            <p className={H}>Changes ({kept} of {items.length} kept)</p>
            <ul className="flex max-h-[44vh] flex-col gap-2 overflow-y-auto pr-1">
              {review.kind === "optimize"
                ? review.edits.map((e, i) => (
                    <li key={i} className={`rounded-[12px] border p-3 transition-colors ${e.keep ? "border-spot/30 bg-spot/[0.04]" : "border-white/[0.06] opacity-60"}`}>
                      <div className="flex items-start gap-2">
                        <span className="min-w-0 flex-1">
                          <span className="text-[12px] font-[600] text-ink">✦ Optimized {/^#{1,6}\s/.test(e.original) ? "heading" : /^\s*\|/.test(e.original) ? "table" : /^\s*[-*+\d]/.test(e.original) ? "list" : "paragraph"}</span>
                          {e.adds.length > 0 && <span className="mt-0.5 block truncate text-[11px] text-ink-muted">Adds: {e.adds.join(", ")}</span>}
                        </span>
                        <button type="button" onClick={() => onView(e.i)} className={`rounded-[7px] border border-white/[0.1] px-2 py-0.5 text-[11px] text-ink-secondary hover:text-ink ${FOCUS}`}>
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => toggle(i)}
                          className={`rounded-[7px] border px-2 py-0.5 text-[11px] font-[550] ${e.keep ? "border-danger/30 text-danger" : "border-white/[0.14] text-ink-secondary"} ${FOCUS}`}
                        >
                          {e.keep ? "Deny" : "Keep"}
                        </button>
                      </div>
                      <details className="mt-2">
                        <summary className="cursor-pointer text-[11px] text-ink-faint hover:text-ink-muted">Original vs suggested</summary>
                        <p className="mt-2 rounded-[8px] border border-white/[0.06] bg-black/20 p-2 text-[12px] leading-relaxed text-ink-muted line-through decoration-white/20">{e.original.slice(0, 400)}</p>
                        <p className="mt-1.5 rounded-[8px] border border-spot/20 bg-spot/[0.04] p-2 text-[12px] leading-relaxed text-ink-secondary">
                          <Highlight text={e.suggested.slice(0, 500)} terms={e.adds} />
                        </p>
                      </details>
                    </li>
                  ))
                : review.links.map((l, i) => (
                    <li key={i} className={`rounded-[12px] border p-3 transition-colors ${l.keep ? "border-spot/30 bg-spot/[0.04]" : "border-white/[0.06] opacity-60"}`}>
                      <div className="flex items-start gap-2">
                        <span className="min-w-0 flex-1">
                          <span className="text-[12px] font-[600] text-ink">⛓ “{l.anchor}”</span>
                          <span className="mt-0.5 block truncate text-[11px] text-ink-muted">→ {l.title}</span>
                        </span>
                        <button type="button" onClick={() => onView(l.i)} className={`rounded-[7px] border border-white/[0.1] px-2 py-0.5 text-[11px] text-ink-secondary hover:text-ink ${FOCUS}`}>
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => toggle(i)}
                          className={`rounded-[7px] border px-2 py-0.5 text-[11px] font-[550] ${l.keep ? "border-danger/30 text-danger" : "border-white/[0.14] text-ink-secondary"} ${FOCUS}`}
                        >
                          {l.keep ? "Deny" : "Keep"}
                        </button>
                      </div>
                    </li>
                  ))}
            </ul>
          </>
        )}
        <div className="flex gap-2">
          <button type="button" onClick={() => setReview({ kind: "idle" })} className={`${BTN_SECONDARY} flex-1`}>
            Cancel
          </button>
          <button type="button" onClick={onApply} disabled={kept === 0 || Boolean(busy)} className={`${BTN_PRIMARY} flex-1 disabled:opacity-40`}>
            ✦ Apply {kept ? `${kept} ` : ""}{kept === 1 ? "change" : "changes"}
          </button>
        </div>
      </div>
    );
  }

  const cov = score.coverage;
  const termRows = cov.terms.filter((t) => !q || t.term.includes(q.toLowerCase()));
  const listRows = (tab === "topics" ? cov.topics : cov.entities).filter((t) => !q || t.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="flex flex-col gap-3">
      <div className={BOX}>
        <div className="flex items-center justify-between">
          <p className={H}>Content score</p>
          <span title="How likely ChatGPT is to quote this page: AI-readiness checks plus coverage of what the pages you learned from cover." className="cursor-help text-[11px] text-ink-faint">
            ⓘ
          </span>
        </div>
        <div className="mt-2">
          <Gauge score={score.score} avg={bench?.avg} top={bench?.top} />
        </div>
        <p className="mt-2 text-center text-[12px] leading-relaxed text-ink-secondary">{verdict(score.score, bench)}</p>
        <button type="button" onClick={() => setDetails((v) => !v)} aria-expanded={details} className={`mx-auto mt-2 flex items-center gap-1 rounded text-[10px] font-[600] tracking-[0.12em] text-ink-muted uppercase hover:text-ink ${FOCUS}`}>
          Details {details ? "▴" : "▾"}
        </button>
        {details && <ChecksList checks={score.checks} busy={busy} onFix={onFix} />}
      </div>

      <button type="button" onClick={onOptimize} disabled={Boolean(busy)} className={`${BTN_PRIMARY} w-full !bg-spot !text-[#1a1408] disabled:opacity-50`}>
        ✦ Auto-Optimize
      </button>
      <button type="button" onClick={onLinks} disabled={Boolean(busy) || !research?.brandPages.length} className={`${BTN_SECONDARY} w-full disabled:opacity-40`}>
        ⛓ Insert internal links
      </button>
      {fixable.length > 0 && (
        <button type="button" onClick={() => onFix()} disabled={Boolean(busy)} className={`${BTN_QUIET} w-full border border-white/[0.07]`}>
          {busy === "fix-all" ? "Fixing… (about 30 s)" : `Fix ${fixable.length} AI-readiness ${fixable.length === 1 ? "issue" : "issues"}`}
        </button>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div className={BOX}>
          <div className="flex items-center justify-between gap-1">
            <p className={H}>Word count</p>
            <Pill tone={wordsTone}>{wordsTone === "good" ? "Optimal" : score.words < lo ? "Short" : "Long"}</Pill>
          </div>
          <p className="numeric mt-1.5 text-[18px] font-[600] text-ink">{score.words.toLocaleString("en-US")}</p>
          <p className="text-[11px] text-ink-faint">
            {lo.toLocaleString("en-US")} – {hi.toLocaleString("en-US")}
          </p>
        </div>
        <div className={BOX}>
          <div className="flex items-center justify-between gap-1">
            <p className={H}>Readability</p>
            <Pill tone={score.readability.grade <= 12 ? "good" : "warn"}>{score.readability.grade <= 12 ? "Optimal" : "Hard"}</Pill>
          </div>
          <p className="mt-1.5 text-[14px] font-[600] text-ink">{score.readability.label}</p>
          <p className="text-[11px] text-ink-faint">Aim: plain English – college</p>
          {score.readability.grade > 12 && (
            <button type="button" onClick={onSimplify} disabled={Boolean(busy)} className={`mt-2 rounded-[7px] border border-spot/30 px-2 py-0.5 text-[11px] font-[550] text-spot hover:border-spot/60 disabled:opacity-40 ${FOCUS}`}>
              {busy === "simplify" ? "Simplifying…" : "✦ Make it simpler"}
            </button>
          )}
        </div>
      </div>
      <div className="flex justify-end gap-3 text-[12px]">
        <button type="button" onClick={onCopy} className={`rounded text-ink-muted hover:text-ink ${FOCUS}`}>
          ⧉ Copy
        </button>
        <button type="button" onClick={onDownload} className={`rounded text-ink-muted hover:text-ink ${FOCUS}`}>
          ↓ Download
        </button>
      </div>

      <div className={BOX}>
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { id: "terms", label: "Terms", count: cov.terms.length },
            { id: "topics", label: "Topics", count: cov.topics.length },
            { id: "entities", label: "Entities", count: cov.entities.length },
          ]}
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search"
          aria-label="Search terms"
          className="mt-3 h-8 w-full rounded-[8px] border border-white/[0.08] bg-transparent px-2.5 text-[12px] text-ink placeholder:text-ink-faint focus:border-accent/50 focus:outline-none"
        />
        <ul className="mt-2 flex max-h-72 flex-col gap-1 overflow-y-auto pr-1">
          {tab === "terms"
            ? termRows.map((t, ti) => (
                <li
                  key={`${ti}-${t.term}`}
                  className={`flex items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[12px] ${
                    t.state === "good" ? "bg-white/[0.05] text-ink" : t.state === "over" ? "bg-danger/[0.07] text-danger" : "bg-spot/[0.06] text-ink-secondary"
                  }`}
                >
                  <span className="truncate">{t.term}</span>
                  <span className={`numeric shrink-0 text-[11px] ${t.state === "under" ? "text-spot" : ""}`}>
                    {t.count}/{t.min}–{t.max}
                  </span>
                </li>
              ))
            : listRows.map((t, ti) => (
                <li key={`${ti}-${t.name}`} className={`flex items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[12px] ${t.covered ? "bg-white/[0.05] text-ink" : "bg-spot/[0.06] text-ink-secondary"}`}>
                  <span className="truncate">{t.name}</span>
                  <span className="shrink-0 text-[11px]">{t.covered ? "✓" : <span className="text-spot">missing</span>}</span>
                </li>
              ))}
          {(tab === "terms" ? termRows : listRows).length === 0 && (
            <li className="px-2 py-3 text-[12px] text-ink-muted">{research?.terms ? "Nothing here." : "Read from the pages you learn from; this page has none yet."}</li>
          )}
        </ul>
      </div>
    </div>
  );
}

/** "Is 68 good?" in one plain line, against the pages ChatGPT cites. */
function verdict(score: number, bench?: { avg: number; top: number }): string {
  if (bench) {
    if (score >= bench.top) return "Beats every page you learned from.";
    if (score >= bench.avg) return `Above the average cited page. The best scores ${bench.top}.`;
    return "Below the pages ChatGPT cites. Auto-Optimize closes the gap.";
  }
  return score >= 80 ? "Strong: ready for AI to quote." : score >= 60 ? "Good. Fix the issues below to go further." : "Needs work. Start with Auto-Optimize.";
}

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  const t = terms.map((x) => x.replace(/^(Entity|Term|Topic):\s*/i, "").trim()).filter((x) => x.length > 2);
  if (!t.length) return <>{text}</>;
  const re = new RegExp(`(${t.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        t.some((x) => x.toLowerCase() === part.toLowerCase()) ? (
          <mark key={i} className="rounded bg-spot/20 px-0.5 text-ink">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

const DOT: Record<ContentCheck["status"], string> = { pass: "bg-accent", warn: "bg-spot", fail: "bg-danger" };

function ChecksList({ checks, busy, onFix }: { checks: ContentCheck[]; busy: string | null; onFix: (ids?: string[]) => void }) {
  const order = { fail: 0, warn: 1, pass: 2 } as const;
  return (
    <ul className="mt-3 flex flex-col gap-0.5 border-t border-white/[0.06] pt-3">
      {[...checks].sort((a, b) => order[a.status] - order[b.status]).map((c) => (
        <li key={c.id} className="flex items-start gap-2.5 rounded-[8px] px-1.5 py-2">
          <span aria-hidden className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${DOT[c.status]}`} />
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-[550] text-ink">
              {c.label}
              <span className="sr-only"> — {c.status === "pass" ? "done" : c.status === "warn" ? "could be better" : "missing"}</span>
            </span>
            <span className="block text-[11px] leading-relaxed text-ink-muted">{c.detail}</span>
          </span>
          {c.fix && c.status !== "pass" && (
            <button
              type="button"
              onClick={() => onFix([c.id])}
              disabled={Boolean(busy)}
              className={`shrink-0 rounded-[7px] border border-spot/30 px-2 py-0.5 text-[11px] font-[550] text-spot hover:border-spot/60 disabled:opacity-40 ${FOCUS}`}
            >
              {busy === `fix-${c.id}` ? "…" : "Fix"}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ── GEO ───────────────────────────────────────────────────────────── */

export function GeoPanel({
  research,
  md,
  faq,
  busy,
  onAdd,
  onSaveFaq,
  onCopy,
}: {
  research: Research | null;
  md: string;
  faq: FaqItem[];
  busy: string | null;
  onAdd: (kind: "add-fact" | "add-faq" | "add-search", value: string) => void;
  onSaveFaq: (faq: FaqItem[]) => void;
  onCopy: (text: string, what: string) => void;
}) {
  const [tab, setTab] = useState<"facts" | "fanout" | "paa">("facts");
  const [schema, setSchema] = useState(false);
  /* older research kept some shop lines (returns, review stats): not facts */
  const facts = (research?.facts ?? []).filter((f) => !SHOP_FACT.test(f.text));
  const sources = [...new Set(facts.map((f) => f.domain))];
  const faqNow = useMemo(() => extractFaq(md), [md]);

  const rivals = (research?.rivalsNamed ?? []).slice(0, 5);
  return (
    <div className="flex flex-col gap-3">
      {research && research.answers > 0 && (
        <div className={BOX}>
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-body-13 font-[600] text-ink">
              <Favicon domain="chatgpt.com" size={16} className="!rounded-full" />
              ChatGPT today
            </p>
            <Pill tone={research.named ? "good" : "bad"}>
              Names you {research.named}/{research.answers}
            </Pill>
          </div>
          {rivals.length > 0 && (
            <p className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[12px] text-ink-muted">
              Names instead
              {rivals.map((r) => (
                <span key={r.name} className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] py-0.5 pl-1 pr-2 text-[11px] text-ink-secondary">
                  {r.domain ? <Favicon domain={r.domain} size={14} /> : null}
                  {r.name}
                </span>
              ))}
            </p>
          )}
          {research.latestAnswer && (
            <details className="mt-2.5">
              <summary className="cursor-pointer text-[12px] text-ink-secondary hover:text-ink">Read its latest answer</summary>
              <p className="mt-2 max-h-56 overflow-y-auto whitespace-pre-line rounded-[10px] border border-white/[0.06] bg-black/30 p-3 text-[12px] leading-relaxed text-ink-muted">{research.latestAnswer}</p>
            </details>
          )}
        </div>
      )}
      <div className={BOX}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-body-13 font-[600] text-ink">Generative Engine Optimization</p>
          <span className="flex items-center gap-2 text-[11px] text-ink-muted">
            FAQ schema <Switch checked={schema} onChange={setSchema} label="Show FAQ schema" small />
          </span>
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">
          AI quotes pages that state checkable facts, answer the searches it runs and the questions people ask. Facts here come from the pages ChatGPT cites, each read on its page.
        </p>
        {sources.length > 0 && (
          <>
            <p className={`${H} mt-3`}>Verification sources</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {sources.slice(0, 8).map((d) => (
                <span key={d} className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] py-0.5 pl-1 pr-2 text-[11px] text-ink-secondary">
                  <Favicon domain={d} size={14} />
                  {d}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {schema ? (
        <FaqEditor initial={faq.length ? faq : faqNow} busy={busy} onSave={onSaveFaq} onCopy={onCopy} />
      ) : (
        <div className={BOX}>
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { id: "facts", label: "Facts", count: facts.length },
              { id: "fanout", label: "Fan-out", count: research?.searches.length ?? 0 },
              { id: "paa", label: "PAA", count: research?.questions.length ?? 0 },
            ]}
          />
          <ul className="mt-3 flex max-h-[52vh] flex-col gap-2 overflow-y-auto pr-1">
            {tab === "facts" &&
              facts.map((f, fi) => {
                /* several facts share a page: the link alone doesn't mean this one is used */
                const used = md.includes(f.url) && phraseCovered(f.text, md);
                return (
                  <li key={`${fi}-${f.text}`} className={`rounded-[12px] border p-3 ${used ? "border-white/[0.12] bg-white/[0.03]" : "border-white/[0.06]"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
                        <Favicon domain={f.domain} size={14} />
                        {f.domain}
                      </span>
                      {used ? <Pill tone="good">✓ In the page</Pill> : <Pill>Verified on page</Pill>}
                    </div>
                    <p className="mt-2 text-[12px] leading-relaxed text-ink-secondary">{f.text}</p>
                    {!used && (
                      <button
                        type="button"
                        onClick={() => onAdd("add-fact", f.text)}
                        disabled={Boolean(busy)}
                        className={`mt-2 rounded-[7px] border border-spot/30 px-2 py-0.5 text-[11px] font-[550] text-spot hover:border-spot/60 disabled:opacity-40 ${FOCUS}`}
                      >
                        {busy === "add-fact" ? "Adding…" : "+ Add to page"}
                      </button>
                    )}
                  </li>
                );
              })}
            {tab === "fanout" &&
              (research?.searches ?? []).map((s, si) => {
                const ok = phraseCovered(s, md, 0.8);
                return (
                  <li key={`${si}-${s}`} className="flex items-start gap-2.5 rounded-[12px] border border-white/[0.06] p-3">
                    <Favicon domain="chatgpt.com" size={14} className="mt-0.5 !rounded-full" />
                    <span className="min-w-0 flex-1 text-[12px] text-ink-secondary">{s}</span>
                    {ok ? (
                      <Pill tone="good">✓ Covered</Pill>
                    ) : (
                      <button type="button" onClick={() => onAdd("add-search", s)} disabled={Boolean(busy)} className={`shrink-0 rounded-[7px] border border-spot/30 px-2 py-0.5 text-[11px] font-[550] text-spot disabled:opacity-40 ${FOCUS}`}>
                        + Cover
                      </button>
                    )}
                  </li>
                );
              })}
            {tab === "paa" &&
              (research?.questions ?? []).map((s, qi) => {
                const ok = phraseCovered(s, md, 1) || faqNow.some((f) => f.q.toLowerCase().includes(s.toLowerCase().replace(/\?$/, "")));
                return (
                  <li key={`${qi}-${s}`} className="flex items-start gap-2.5 rounded-[12px] border border-white/[0.06] p-3">
                    <Favicon domain="google.com" size={14} className="mt-0.5" />
                    <span className="min-w-0 flex-1 text-[12px] text-ink-secondary">{s}</span>
                    {ok ? (
                      <Pill tone="good">✓ Answered</Pill>
                    ) : (
                      <button type="button" onClick={() => onAdd("add-faq", s)} disabled={Boolean(busy)} className={`shrink-0 rounded-[7px] border border-spot/30 px-2 py-0.5 text-[11px] font-[550] text-spot disabled:opacity-40 ${FOCUS}`}>
                        + Add as FAQ
                      </button>
                    )}
                  </li>
                );
              })}
            {((tab === "facts" && !facts.length) || (tab === "fanout" && !research?.searches.length) || (tab === "paa" && !research?.questions.length)) && (
              <li className="px-1 py-3 text-[12px] text-ink-muted">Nothing found for this question.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

function FaqEditor({ initial, busy, onSave, onCopy }: { initial: FaqItem[]; busy: string | null; onSave: (f: FaqItem[]) => void; onCopy: (t: string, w: string) => void }) {
  const [items, setItems] = useState<FaqItem[]>(initial.length ? initial : [{ q: "", a: "" }]);
  const valid = items.filter((f) => f.q.trim() && f.a.trim());
  const schema = faqJsonLd(valid);
  const field = "w-full rounded-[8px] border border-white/[0.08] bg-transparent px-2.5 py-1.5 text-[12px] text-ink focus:border-accent/50 focus:outline-none";
  return (
    <div className={BOX}>
      <div className="flex items-center justify-between">
        <p className="text-body-13 font-[600] text-ink">FAQ schema</p>
        <span className="flex gap-1.5">
          <button type="button" onClick={() => onCopy(schema, "FAQ schema")} className={`${BTN_QUIET} !min-h-8 !px-2 text-[12px]`}>
            ⧉ Copy
          </button>
          <button type="button" onClick={() => onSave(valid)} disabled={Boolean(busy)} className={`${BTN_PRIMARY} !min-h-8 !px-3 text-[12px]`}>
            Save changes
          </button>
        </span>
      </div>
      <p className="mt-1 text-[11px] text-ink-muted">These go into the page as structured data, so AI and Google can read each answer directly.</p>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((f, i) => (
          <li key={i} className="flex gap-2 rounded-[10px] border border-white/[0.06] p-2">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <input value={f.q} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} placeholder="Question" aria-label={`Question ${i + 1}`} className={field} />
              <textarea value={f.a} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} placeholder="Answer" rows={3} aria-label={`Answer ${i + 1}`} className={`${field} resize-y`} />
            </div>
            <button type="button" onClick={() => setItems(items.filter((_, j) => j !== i))} aria-label={`Delete question ${i + 1}`} className={`h-7 w-7 shrink-0 rounded-[7px] text-ink-faint hover:text-danger ${FOCUS}`}>
              ×
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setItems([...items, { q: "", a: "" }])} className={`${BTN_QUIET} mt-2 w-full border border-dashed border-white/[0.12]`}>
        + Add another FAQ
      </button>
      <p className={`${H} mt-4`}>JSON-LD FAQ schema preview</p>
      <pre className="mt-2 max-h-56 overflow-auto rounded-[10px] border border-white/[0.06] bg-black/40 p-3 text-[10.5px] leading-relaxed text-ink-muted">{schema}</pre>
    </div>
  );
}

/* ── Outline ──────────────────────────────────────────────────────── */

export function OutlinePanel({
  md,
  score,
  meta,
  research,
  domain,
  busy,
  onSaveMeta,
  onCopy,
}: {
  md: string;
  score: ContentScore;
  meta: ContentMeta;
  research: Research | null;
  domain: string;
  busy: string | null;
  onSaveMeta: (m: ContentMeta) => void;
  onCopy: (text: string, what: string) => void;
}) {
  const [m, setM] = useState(meta);
  const headings = splitBlocks(md)
    .map((b) => b.match(/^(#{1,4})\s+(.+)$/))
    .filter((x): x is RegExpMatchArray => Boolean(x))
    .map((x) => ({ level: x[1].length, text: x[2].replace(/\*\*/g, "") }));
  const outlineText = headings.map((h) => `${"  ".repeat(Math.max(0, h.level - 2))}${"#".repeat(h.level)} ${h.text}`).join("\n");
  const picked = research?.baselines.filter((b) => b.selected) ?? [];
  const field = "mt-1 w-full rounded-[9px] border border-white/[0.09] bg-white/[0.02] px-2.5 py-2 text-[12px] text-ink focus:border-accent/50 focus:outline-none";
  const Count = ({ n, max }: { n: number; max: number }) => <span className={`numeric text-[10px] ${n > max ? "text-danger" : "text-ink-faint"}`}>{n}/{max}</span>;

  return (
    <div className="flex flex-col gap-3">
      <div className={BOX}>
        <p className={H}>Article stats</p>
        <div className="mt-2 flex items-center gap-4">
          <Gauge score={score.score} size={120} label="Content score" />
          <dl className="grid flex-1 grid-cols-1 gap-2 text-[12px]">
            <div className="flex justify-between">
              <dt className="text-ink-muted"># Headings</dt>
              <dd className="numeric font-[600] text-ink">{headings.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Words</dt>
              <dd className="numeric font-[600] text-ink">{score.words.toLocaleString("en-US")}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className={BOX}>
        <p className={H}>Suggested meta</p>
        <label className="mt-3 block">
          <span className="flex items-center justify-between text-[11px] text-ink-secondary">
            SEO title <span className="flex items-center gap-2"><Count n={m.seoTitle.length} max={60} /><button type="button" onClick={() => onCopy(m.seoTitle, "SEO title")} className="text-ink-faint hover:text-ink">⧉</button></span>
          </span>
          <input value={m.seoTitle} onChange={(e) => setM({ ...m, seoTitle: e.target.value })} className={field} />
        </label>
        <label className="mt-3 block">
          <span className="flex items-center justify-between text-[11px] text-ink-secondary">
            URL slug <button type="button" onClick={() => onCopy(`/${m.slug}`, "Slug")} className="text-ink-faint hover:text-ink">⧉</button>
          </span>
          <input value={m.slug} onChange={(e) => setM({ ...m, slug: e.target.value })} className={field} />
          <span className="mt-1 block truncate text-[10px] text-ink-faint">
            {domain}/{m.slug}
          </span>
        </label>
        <label className="mt-3 block">
          <span className="flex items-center justify-between text-[11px] text-ink-secondary">
            Meta description <span className="flex items-center gap-2"><Count n={m.description.length} max={160} /><button type="button" onClick={() => onCopy(m.description, "Meta description")} className="text-ink-faint hover:text-ink">⧉</button></span>
          </span>
          <textarea value={m.description} onChange={(e) => setM({ ...m, description: e.target.value })} rows={3} className={`${field} resize-none`} />
        </label>
        <button type="button" onClick={() => onSaveMeta(m)} disabled={Boolean(busy)} className={`${BTN_PRIMARY} mt-3 !min-h-8 text-[12px]`}>
          Save meta
        </button>
      </div>

      <div className={BOX}>
        <div className="flex items-center justify-between">
          <p className={H}>Article outline</p>
          <button type="button" onClick={() => onCopy(outlineText, "Outline")} className={`text-[11px] text-ink-muted hover:text-ink ${FOCUS}`}>
            ⧉ Copy
          </button>
        </div>
        <details className="mt-2">
          <summary className="cursor-pointer text-[12px] text-ink-secondary">Content structure · {headings.length} headings</summary>
          <ol className="mt-2 flex flex-col gap-1">
            {headings.map((h, i) => (
              <li key={i} className="flex items-baseline gap-2 text-[12px] text-ink-secondary" style={{ paddingLeft: `${Math.max(0, h.level - 2) * 12}px` }}>
                <span className="text-[9px] font-[600] text-ink-faint">H{h.level}</span>
                <span className="truncate">{h.text}</span>
              </li>
            ))}
          </ol>
        </details>
      </div>

      {picked.length > 0 && (
        <div className={BOX}>
          <div className="flex items-center justify-between">
            <p className={H}>Competitor analysis</p>
            <span className="text-[10px] text-ink-faint">{picked.length} sources</span>
          </div>
          <ul className="mt-2 flex flex-col gap-1.5">
            {picked.map((b, bi) => (
              <li key={`${bi}-${b.url}`} className="rounded-[10px] border border-white/[0.06]">
                <details>
                  <summary className="flex cursor-pointer items-center gap-2.5 px-2.5 py-2">
                    <Favicon domain={b.domain} size={18} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-[550] text-ink">{b.domain}</span>
                      <span className="block text-[10px] text-ink-faint">
                        {b.words.toLocaleString("en-US")} words · {b.type}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onCopy(b.headings.join("\n"), `${b.domain} outline`);
                      }}
                      className="text-[11px] text-ink-faint hover:text-ink"
                    >
                      ⧉
                    </button>
                  </summary>
                  <ol className="flex flex-col gap-1 border-t border-white/[0.05] px-3 py-2">
                    {b.headings.map((h, i) => (
                      <li key={i} className="truncate text-[11px] text-ink-muted">
                        {h}
                      </li>
                    ))}
                    {!b.headings.length && <li className="text-[11px] text-ink-faint">No headings found.</li>}
                  </ol>
                </details>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ── Publish & results ────────────────────────────────────────────── */

/* Send the finished article to the founder's CMS as a draft (18 Dec):
   WordPress, Webflow, Wix, Next.js or any other app, connected once in
   Settings → Connections. On WordPress the founder can turn on publishing
   from here (31 Dec): off by default, asked once more before each page. */
type CmsConn = { id: string; label: string; kind: string; siteUrl: string; config?: { allowPublish?: boolean } };
const hostOf = (u: string) => u.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/.*$/, "");

function SendToCms({ piece, onFlush, onPiece }: { piece: ContentPiece; onFlush: () => Promise<boolean>; onPiece: (p: ContentPiece) => void }) {
  const [conns, setConns] = useState<CmsConn[] | null>(null);
  const [pick, setPick] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const [edit, setEdit] = useState<string | null>(piece.settings.sentTo?.editUrl ?? null);
  const [step, setStep] = useState<"closed" | "allow" | "confirm">("closed");
  const [busy, setBusy] = useState<"allow" | "publish" | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/publish")
      .then((r) => (r.ok ? r.json() : { connections: [] }))
      .then((d: { connections?: CmsConn[] }) => {
        if (!live) return;
        setConns(d.connections ?? []);
        /* the brand's own site first, so a page never goes to the wrong one */
        const own = d.connections?.find((c) => piece.settings.sentTo?.connectionId === c.id) ?? d.connections?.find((c) => c.siteUrl && (hostOf(c.siteUrl) === piece.domain || hostOf(c.siteUrl).endsWith(`.${piece.domain}`)));
        setPick((own ?? d.connections?.[0])?.id ?? "");
      })
      .catch(() => live && setConns([]));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /** what is on the screen is what goes out */
  async function saved() {
    if (await onFlush()) return true;
    setState("error");
    setMsg("Couldn't save your last edits. Check your connection.");
    return false;
  }
  async function send() {
    setState("sending");
    setMsg(null);
    if (!(await saved())) return;
    const res = await fetch("/api/publish/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pieceId: piece.id, connectionId: pick }) }).catch(() => null);
    const d = (res ? await res.json().catch(() => ({})) : {}) as { error?: string; editUrl?: string | null; label?: string; kind?: string };
    if (!res?.ok) {
      setState("error");
      setMsg(d.error ?? "Couldn't send it. Try again.");
      return;
    }
    setState("sent");
    setEdit(d.editUrl ?? null);
    setMsg(d.kind === "github" || d.kind === "nextjs" ? "Pull request opened. Read it on GitHub, then merge to publish." : `Draft sent to ${d.label ?? "your CMS"}. Review it there and press Publish.`);
  }
  const conn = conns?.find((c) => c.id === pick);
  async function allow() {
    setBusy("allow");
    setMsg(null);
    const res = await fetch("/api/publish", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: pick, allowPublish: true }) }).catch(() => null);
    const d = (res ? await res.json().catch(() => ({})) : {}) as { connection?: CmsConn; error?: string };
    setBusy(null);
    if (!res?.ok || !d.connection) {
      setState("error");
      setMsg(d.error ?? "Couldn't turn it on. Try again.");
      return;
    }
    setState("idle");
    setConns((l) => (l ?? []).map((c) => (c.id === d.connection!.id ? d.connection! : c)));
    setStep("confirm");
  }
  async function publish() {
    setBusy("publish");
    setMsg(null);
    if (!(await saved())) return setBusy(null);
    const res = await fetch("/api/publish/live", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pieceId: piece.id, connectionId: pick }) }).catch(() => null);
    const d = (res ? await res.json().catch(() => ({})) : {}) as { piece?: ContentPiece; error?: string };
    setBusy(null);
    if (!res?.ok || !d.piece) {
      setState("error");
      setStep("closed");
      setMsg(d.error ?? "We lost the connection. Reload this page to see if it went live before trying again.");
      return;
    }
    onPiece(d.piece);
  }
  if (conns === null) return <p className="text-[12px] text-ink-muted">Checking your connections…</p>;
  if (conns.length === 0) {
    return (
      <div className="flex flex-col gap-1.5 rounded-[12px] border border-dashed border-white/[0.1] p-3">
        <p className="text-body-13 text-ink">Send it to your site in one click</p>
        <p className="text-[12px] text-ink-muted">Connect WordPress, Webflow, Framer, Wix, Shopify, Ghost, Next.js or Notion. It arrives as a draft.</p>
        <Link href="/app/settings/connections#publishing" className={`${BTN_SECONDARY} mt-1 self-start`}>Connect your site</Link>
      </div>
    );
  }
  const sentBefore = piece.settings.sentTo && state === "idle";
  /* an improved page would go up as a second copy, so it stays a draft */
  const canPublish = conn?.kind === "wordpress" && piece.mode === "write";
  const on = canPublish && Boolean(conn?.config?.allowPublish);
  const site = conn ? hostOf(conn.siteUrl) : "";
  if (step !== "closed" && conn) {
    return (
      <div role="group" aria-label="Publish this page" className="flex flex-col gap-2.5 rounded-[12px] border border-spot/30 bg-spot/[0.05] p-3.5">
        <p className="text-body-13 font-[550] text-ink">{step === "allow" ? `Let Prominelle publish on ${site}?` : `Publish this page on ${site} now?`}</p>
        <p className="text-[12px] leading-5 text-ink-secondary">
          {step === "allow"
            ? "It stays off until you say yes. Even then, a page goes out only when you press Publish on it. Turn it off any time in Settings → Connections."
            : "Anyone can read it as soon as it's up. We check that it opens, then start measuring. You can undo it for 30 days."}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={step === "allow" ? allow : publish} disabled={busy !== null} className={`${BTN_PRIMARY} min-h-9 disabled:opacity-60`}>
            {busy === "allow" ? "Checking…" : busy === "publish" ? "Publishing and checking…" : step === "allow" ? "Yes, turn it on" : "Yes, publish it"}
          </button>
          <button type="button" onClick={() => setStep("closed")} disabled={busy !== null} className={`${BTN_QUIET} min-h-9`}>Cancel</button>
        </div>
        {msg && <p role="alert" className="text-[12px] text-danger">{msg}</p>}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {conns.length > 1 && (
          <select value={pick} onChange={(e) => { setPick(e.target.value); setMsg(null); setState("idle"); }} aria-label="Where to send" className={`h-9 rounded-[10px] border border-white/[0.09] bg-[#161616] px-2 text-[12px] text-ink ${FOCUS}`}>
            {conns.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        )}
        {on && (
          <button type="button" onClick={() => { setMsg(null); setState("idle"); setStep("confirm"); }} disabled={state === "sending"} className={`${BTN_PRIMARY} disabled:opacity-50`}>
            Approve and publish
          </button>
        )}
        <button type="button" onClick={send} disabled={state === "sending" || !pick} className={`${on ? BTN_SECONDARY : BTN_PRIMARY} disabled:opacity-50`}>
          {state === "sending" ? "Sending…" : `Send as draft${conns.length === 1 ? ` to ${conns[0].label.split(" · ")[0]}` : ""}`}
        </button>
      </div>
      {canPublish && !on && (
        <button type="button" onClick={() => { setMsg(null); setState("idle"); setStep("allow"); }} className={`self-start rounded text-left text-[12px] text-accent hover:underline ${FOCUS}`}>
          Or publish it from here, without opening WordPress
        </button>
      )}
      {sentBefore && <p className="text-[12px] text-ink-muted">Sent to {piece.settings.sentTo!.label} {formatDate(piece.settings.sentTo!.at)}.</p>}
      {msg && <p role="status" className={`text-[12px] ${state === "error" ? "text-danger" : "text-[#4fd1a5]"}`}>{msg}</p>}
      {edit && (state === "sent" || sentBefore) && (
        <a href={edit} target="_blank" rel="noopener noreferrer" className="text-[12px] text-accent hover:underline">Open the draft ↗</a>
      )}
    </div>
  );
}

export function PublishPanel({
  piece,
  proof,
  tracking,
  busy,
  onPublish,
  onUnpublish,
  onCopyPage,
  onCopyPrBrief,
  onFlush,
  onPiece,
}: {
  piece: ContentPiece;
  proof: PageProof | null;
  tracking: TrackingState | null;
  busy: string | null;
  onPublish: (url: string) => void;
  onUnpublish: () => void;
  onCopyPage: () => void;
  onCopyPrBrief?: () => void;
  /** saves what was typed; false when it couldn't */
  onFlush: () => Promise<boolean>;
  onPiece: (p: ContentPiece) => void;
}) {
  const live = piece.settings.live;
  const [url, setUrl] = useState(piece.publishedUrl ?? "");
  const linkedin = piece.format === "linkedin";
  if (live && !piece.settings.verifiedLiveAt) {
    return (
      <div className={`${BOX} flex flex-col gap-3`}>
        <p className="text-body-15 font-[600] text-ink">It&apos;s on your site. Our check didn&apos;t pass yet.</p>
        <p className="text-body-13 text-ink-secondary">Open it and look. A cache can need a few minutes. Measuring starts once the check passes.</p>
        <a href={live.url} target="_blank" rel="noopener noreferrer" className="truncate text-body-13 text-accent hover:underline">{live.url} ↗</a>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => onPublish(live.url)} disabled={Boolean(busy)} className={`${BTN_PRIMARY} disabled:opacity-50`}>{busy === "meta" ? "Checking…" : "Check again"}</button>
          <UndoPublish piece={piece} onPiece={onPiece} />
        </div>
      </div>
    );
  }
  if (piece.status !== "published" || !piece.settings.verifiedLiveAt) {
    return (
      <div className={`${BOX} flex flex-col gap-3`}>
        <p className="text-body-15 font-[600] text-ink">{linkedin ? "Post it, then track it" : "Publish, then track it"}</p>
        <p className="text-body-13 text-ink-secondary">
          {piece.publishedUrl && !piece.settings.verifiedLiveAt
            ? "Verify the public article to start tracking."
            : linkedin
              ? "1. Copy the article. 2. Paste it in LinkedIn's article editor on your personal profile and publish. 3. Paste the article link here."
              : "Send it to your site. Once it's public, we check it and start measuring. Published it yourself? Paste the link below."}
        </p>
        {linkedin ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onCopyPage} className={BTN_PRIMARY}>Copy article</button>
            <a href="https://www.linkedin.com/article/new/" target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>Open LinkedIn editor ↗</a>
          </div>
        ) : (
          <SendToCms piece={piece} onFlush={onFlush} onPiece={onPiece} />
        )}
        <div className="flex flex-wrap gap-2">
          {!linkedin && <button type="button" onClick={onCopyPage} className={BTN_SECONDARY}>Copy draft</button>}
          {onCopyPrBrief && (
            <button type="button" onClick={onCopyPrBrief} className={BTN_SECONDARY}>Copy GitHub PR brief</button>
          )}
        </div>
        <div className="flex items-center gap-2 rounded-[10px] border border-white/[0.09] bg-white/[0.02] px-2.5 focus-within:border-accent/50">
          {piece.domain && <Favicon domain={piece.domain} size={14} />}
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={linkedin ? "https://www.linkedin.com/pulse/…" : `https://${piece.domain}/…`} aria-label="Live page address" className="h-10 min-w-0 flex-1 bg-transparent text-[12px] text-ink focus:outline-none" />
        </div>
        <button type="button" onClick={() => onPublish(url.trim())} disabled={Boolean(busy) || !/^https?:\/\/\S+\.\S+/.test(url.trim())} className={`${BTN_PRIMARY} disabled:opacity-50`}>
          {busy === "meta" ? "Verifying…" : "Verify & start tracking"}
        </button>
        <p className="text-[11px] leading-relaxed text-ink-muted">Every scan then asks ChatGPT “{piece.prompt}” and shows, before vs after, whether it names you or cites this page.</p>
      </div>
    );
  }
  return (
    <div className={`${BOX} flex flex-col gap-3`}>
      <div>
        <p className={H}>Verified live · {formatDate(piece.settings.verifiedLiveAt)}</p>
        <a href={piece.publishedUrl ?? "#"} target="_blank" rel="noopener noreferrer" className="mt-1 flex items-center gap-1.5 truncate text-body-13 text-accent hover:underline">
          {piece.domain && <Favicon domain={piece.domain} size={14} />}
          {piece.publishedUrl}
        </a>
      </div>
      <TrackingNote t={tracking} />
      {(!proof || proof.after.runs === 0) ? tracking?.missing.length ? null : (
        <p className="rounded-[12px] border border-white/[0.07] p-3 text-body-13 text-ink-secondary">
          The next scan asks ChatGPT this question again; results show here. ChatGPT can take a few weeks to find a new page.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Before" value={`${proof.before.named}/${proof.before.runs || "–"}`} sub="answers named you" />
          <Stat label="After" value={`${proof.after.named}/${proof.after.runs}`} sub="answers named you" good={proof.after.named / proof.after.runs > (proof.before.runs ? proof.before.named / proof.before.runs : 0)} />
          <Stat label="Cited this page" value={`${proof.after.citedPage}×`} sub={proof.lastCitedAt ? `last ${formatDate(proof.lastCitedAt)}` : "not yet"} good={proof.after.citedPage > 0} />
          <Stat label="Cited your site" value={`${proof.after.citedSite}×`} sub="any page" />
        </div>
      )}
      {piece.settings.moveId && (
        <Link href={"/app/moves/" + piece.settings.moveId} className={`${BTN_SECONDARY} self-start`}>View tracked move</Link>
      )}
      {live ? (
        <UndoPublish piece={piece} onPiece={onPiece} />
      ) : (
        <button type="button" onClick={onUnpublish} disabled={Boolean(busy)} className={`${BTN_QUIET} self-start`}>
          Mark as draft again
        </button>
      )}
    </div>
  );
}

/* Takes a page we published back to a draft on their site (30 days). */
function UndoPublish({ piece, onPiece }: { piece: ContentPiece; onPiece: (p: ContentPiece) => void }) {
  const [state, setState] = useState<"idle" | "ask" | "busy">("idle");
  const [err, setErr] = useState<string | null>(null);
  const live = piece.settings.live!;
  const left = 30 - Math.floor((Date.now() - Date.parse(live.at)) / 86_400_000);
  if (left <= 0) return <p className="text-[12px] text-ink-muted">Published from here {formatDate(live.at)}. To take it down now, use WordPress.</p>;
  async function undo() {
    setState("busy");
    setErr(null);
    const res = await fetch("/api/publish/live", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pieceId: piece.id }) }).catch(() => null);
    const d = (res ? await res.json().catch(() => ({})) : {}) as { piece?: ContentPiece; error?: string };
    if (!res?.ok || !d.piece) {
      setState("ask");
      setErr(d.error ?? "Couldn't undo it. Try again.");
      return;
    }
    onPiece(d.piece);
  }
  if (state === "idle") {
    return (
      <button type="button" onClick={() => setState("ask")} className={`${BTN_QUIET} self-start`}>
        Undo publishing <span className="text-ink-faint">· {left} {left === 1 ? "day" : "days"} left</span>
      </button>
    );
  }
  return (
    <div className="flex w-full flex-col gap-2 rounded-[12px] border border-white/[0.09] p-3">
      <p className="text-[12px] leading-5 text-ink-secondary">Take it off {hostOf(live.url)}? It goes back to a draft there, and measuring stops. Your text is kept.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={undo} disabled={state === "busy"} className={`${BTN_SECONDARY} min-h-9 disabled:opacity-60`}>{state === "busy" ? "Undoing…" : "Yes, take it down"}</button>
        <button type="button" onClick={() => setState("idle")} disabled={state === "busy"} className={`${BTN_QUIET} min-h-9`}>Keep it live</button>
      </div>
      {err && <p role="alert" className="text-[12px] text-danger">{err}</p>}
    </div>
  );
}

function Stat({ label, value, sub, good }: { label: string; value: string; sub: string; good?: boolean }) {
  return (
    <div className={`rounded-[12px] border p-3 ${good ? "border-spot/35 bg-spot/[0.06]" : "border-white/[0.07] bg-white/[0.02]"}`}>
      <p className="text-[11px] text-ink-muted">{label}</p>
      <p className="numeric text-[20px] font-[600] text-ink">{value}</p>
      <p className="text-[11px] text-ink-faint">{sub}</p>
    </div>
  );
}
