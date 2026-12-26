"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS } from "@/components/app/features/ui";
import type { Move } from "@/lib/moves/types";
import { KindTag, LiveBadge, MoveStatus } from "./parts";

/* One goal's recommendations: a single list, best first (23 Dec: the
   Doing / Suggested groups and the Accept step are gone; AIclicks and Peec
   both show one ranked list with one button). The first row says "Start
   here". Strictly by score, so "best first" is true; one on your to-do
   carries a small label. What is done folds below. */

export default function GoalMoves({ moves, empty, max = 5 }: { moves: Move[]; empty: string; max?: number }) {
  const [all, setAll] = useState(false);
  const open = moves
    .filter((m) => m.status === "new" || m.status === "in_progress")
    .sort((a, b) => b.score - a.score);
  const live = moves.filter((m) => m.status === "measuring" || m.status === "done");
  const shown = all ? open : open.slice(0, max);
  const top = Math.max(...open.map((m) => m.score), 0);

  if (open.length + live.length === 0) {
    return <p className="rounded-[14px] border border-dashed border-white/[0.09] px-5 py-6 text-body-13 text-ink-secondary">{empty}</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {open.length > 0 ? (
        <ul className="overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.012]">
          {shown.map((m, i) => (
            <Row key={m.id} m={m} first={i === 0} high={m.score >= top * 0.75} />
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

function Row({ m, first, high }: { m: Move; first: boolean; high: boolean }) {
  const t = m.evidence.targets.length;
  return (
    <li className={`relative flex flex-col gap-3 border-t border-white/[0.06] px-5 py-4 transition-colors first:border-t-0 hover:bg-white/[0.02] sm:flex-row sm:items-center sm:gap-5 ${first ? "bg-white/[0.02]" : ""}`}>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <KindTag m={m} />
          {first && <span className="rounded-full bg-spot/15 px-2 py-px text-[11px] font-[550] text-spot">Start here</span>}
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
            {t > 0 && `${t} ${t === 1 ? "question" : "questions"} · `}~{m.effortMin} min
          </span>
        </span>
        <span aria-hidden className={`${first ? BTN_PRIMARY : BTN_SECONDARY} pointer-events-none min-h-9`}>
          {m.status === "in_progress" ? "Continue" : "Start"}
          <ArrowRightIcon size={13} />
        </span>
      </div>
    </li>
  );
}
