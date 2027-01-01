"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS } from "@/components/app/features/ui";
import WriteButton from "@/components/app/content/WriteButton";
import { actionLabel, contentHref, isPageEdit, missedAnswers } from "@/lib/moves/links";
import type { Move } from "@/lib/moves/types";
import { KindTag, LiveBadge, MoveStatus } from "./parts";

/* One goal's recommendations: a single list, best first (23 Dec: the
   Doing / Suggested groups and the Accept step are gone; AIclicks and Peec
   both show one ranked list with one button). The first row says "Start
   here". Strictly by score, so "best first" is true; one on your to-do
   carries a small label. What is done folds below.
   31 Dec: a long list can be sorted (best, most missed answers, quickest)
   and narrowed by kind; the button says what it does, and an article
   starts writing right from here. */

export type StartedPages = Record<string, { href: string; label: string }>;

const SORTS = {
  best: { label: "Best first", by: (a: Move, b: Move) => b.score - a.score },
  missed: { label: "Most missed answers", by: (a: Move, b: Move) => missedAnswers(b) - missedAnswers(a) || b.score - a.score },
  quick: { label: "Quickest first", by: (a: Move, b: Move) => a.effortMin - b.effortMin || b.score - a.score },
} as const;
type Sort = keyof typeof SORTS;

export default function GoalMoves({ moves, empty, max = 5, started }: { moves: Move[]; empty: string; max?: number; /** pages already started, by move */ started?: StartedPages }) {
  const [all, setAll] = useState(false);
  const [sort, setSort] = useState<Sort>("best");
  const [kind, setKind] = useState<"all" | "new" | "improve">("all");
  const every = moves.filter((m) => m.status === "new" || m.status === "in_progress");
  const edits = every.filter(isPageEdit).length;
  const mixed = edits > 0 && edits < every.length;
  const pick = mixed ? kind : "all";
  const open = every.filter((m) => pick === "all" || isPageEdit(m) === (pick === "improve")).sort(SORTS[sort].by);
  const live = moves.filter((m) => m.status === "measuring" || m.status === "done");
  const shown = all ? open : open.slice(0, max);
  const top = Math.max(...every.map((m) => m.score), 0);

  if (open.length + live.length === 0) {
    return <p className="rounded-[14px] border border-dashed border-white/[0.09] px-5 py-6 text-body-13 text-ink-secondary">{empty}</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {every.length > max && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5">
            {mixed &&
              ([["all", "All", every.length], ["new", "New pages", every.length - edits], ["improve", "Improve a page", edits]] as const).map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={kind === id}
                  onClick={() => setKind(id)}
                  className={`min-h-8 cursor-pointer rounded-full px-3 text-[12px] transition-colors ${kind === id ? "bg-white/[0.1] text-ink" : "text-ink-muted ring-1 ring-white/[0.08] hover:text-ink"} ${FOCUS}`}
                >
                  {label} <span className="numeric opacity-70">{count}</span>
                </button>
              ))}
          </div>
          <label className="flex items-center gap-2 text-[12px] text-ink-muted">
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`h-8 rounded-[9px] border border-white/[0.09] bg-[#161616] px-2 text-[12px] text-ink ${FOCUS}`}>
              {(Object.keys(SORTS) as Sort[]).map((s) => (
                <option key={s} value={s}>{SORTS[s].label}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      {open.length > 0 ? (
        <ul className="overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.012]">
          {shown.map((m, i) => (
            <Row key={m.id} m={m} first={i === 0} best={sort === "best" && pick === "all"} high={m.score >= top * 0.75} page={started?.[m.id]} />
          ))}
        </ul>
      ) : (
        <p className="rounded-[14px] border border-dashed border-white/[0.09] px-5 py-6 text-body-13 text-ink-secondary">{empty}</p>
      )}
      {open.length > max && (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`${BTN_QUIET} min-h-9 self-start`}>
          {all ? "Show less" : `Show ${open.length - max} more`}
        </button>
      )}
      {live.length > 0 && (
        <details className="rounded-[14px] border border-white/[0.07]">
          <summary className={`cursor-pointer px-5 py-3 text-body-13 text-ink-secondary hover:text-ink ${FOCUS}`}>
            Done <span className="numeric text-ink-muted">({live.length})</span>
          </summary>
          <ul className="border-t border-white/[0.06]">
            {live.map((m) => (
              <li key={m.id} className="border-t border-white/[0.06] first:border-t-0">
                <Link href={`/app/moves/${m.id}`} className={`flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 hover:bg-white/[0.02] ${FOCUS}`}>
                  <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{m.title}</span>
                  {m.status === "measuring" ? <LiveBadge m={m} /> : <MoveStatus m={m} />}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Row({ m, first, best, high, page }: { m: Move; first: boolean; best: boolean; high: boolean; page?: { href: string; label: string } }) {
  const t = m.evidence.targets.length;
  const missed = missedAnswers(m);
  /* a new article starts from here; everything else opens its task */
  const write = !page && !isPageEdit(m) ? contentHref(m) : null;
  const look = `${first ? BTN_PRIMARY : BTN_SECONDARY} min-h-9`;
  return (
    <li className={`relative flex flex-col gap-3 border-t border-white/[0.06] px-5 py-4 transition-colors first:border-t-0 hover:bg-white/[0.02] sm:flex-row sm:items-center sm:gap-5 ${first ? "bg-white/[0.02]" : ""}`}>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <KindTag m={m} />
          {first && best && <span className="rounded-full bg-spot/15 px-2 py-px text-[11px] font-[550] text-spot">Start here</span>}
          {m.status === "in_progress" && <span className="text-[12px] text-ink-secondary">On your to-do</span>}
        </p>
        <Link href={`/app/moves/${m.id}`} className={`mt-1.5 block text-body-15 font-[500] text-ink after:absolute after:inset-0 ${FOCUS}`}>
          {m.title}
        </Link>
        <p className="mt-0.5 line-clamp-2 text-body-13 text-ink-muted">{m.why}</p>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4">
        <span className="text-[12px] text-ink-muted sm:text-right">
          {high && <span className="block text-[#4fd1a5]">High impact</span>}
          <span className="numeric">
            {missed > 0 ? <span title={`AI answered ${t === 1 ? "this question" : `these ${t} questions`} without naming you ${missed} ${missed === 1 ? "time" : "times"}`}>{missed} missed {missed === 1 ? "answer" : "answers"} · </span> : t > 0 && `${t} ${t === 1 ? "question" : "questions"} · `}~{m.effortMin} min
          </span>
        </span>
        {write ? (
          <span className="relative z-10">
            <WriteButton href={write} label={actionLabel(m)} about={m.title} className={look} change={false} />
          </span>
        ) : page ? (
          <Link href={page.href} aria-label={`${page.label}: ${m.title}`} className={`relative z-10 ${look}`}>
            {page.label}
            <ArrowRightIcon size={13} />
          </Link>
        ) : (
          <span aria-hidden className={`${look} pointer-events-none`}>
            {actionLabel(m)}
            <ArrowRightIcon size={13} />
          </span>
        )}
      </div>
    </li>
  );
}
