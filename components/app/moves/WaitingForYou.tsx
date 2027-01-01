"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, FOCUS, Tag } from "@/components/app/features/ui";
import { WAITING_LABEL, WORKING_DETAIL, waitingCount, type WaitingItem, type WaitingKind } from "@/lib/moves/waiting";

/* The founder's inbox (31 Dec): what AI finished and only they can approve.
   Nothing here sends or publishes; every button opens the work to read.
   Pages still being written are watched quietly and turn into "Review". */

const SHOW = 4;
const KIND_ONE: Record<WaitingKind, string> = { page: "Page", email: "Email", edits: "Page edits", reply: "Reply", fix: "Fix" };

export default function WaitingForYou({ items }: { items: WaitingItem[] }) {
  const router = useRouter();
  const [all, setAll] = useState(false);
  const [kind, setKind] = useState<WaitingKind | null>(null);

  const working = items.filter((i) => i.state === "working").map((i) => `${i.href.split("/").pop()}|${i.detail}`).join(",");
  useEffect(() => {
    if (!working) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      const moved = await Promise.all(
        working.split(",").map(async (w) => {
          const [id, shown] = w.split("|");
          const res = await fetch(`/api/content/${id}`, { cache: "no-store" }).catch(() => null);
          const data = res?.ok ? ((await res.json().catch(() => null)) as { piece?: { stage: string } } | null) : null;
          return Boolean(data?.piece && WORKING_DETAIL[data.piece.stage] !== shown);
        }),
      );
      if (stop) return;
      if (moved.some(Boolean)) router.refresh();
      timer = setTimeout(tick, 8000);
    };
    timer = setTimeout(tick, 8000);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [working, router]);

  if (!items.length) return null;
  const kinds = (Object.keys(WAITING_LABEL) as WaitingKind[]).map((k) => ({ k, count: items.filter((i) => i.kind === k).length })).filter((x) => x.count > 0);
  /* a filter only earns its place when the list is long and mixed */
  const filter = items.length > SHOW && kinds.length > 1;
  const active = filter && kinds.some((x) => x.k === kind) ? kind : null;
  const list = active ? items.filter((i) => i.kind === active) : items;
  const shown = all ? list : list.slice(0, SHOW);
  const count = waitingCount(items);

  return (
    <section id="waiting" aria-labelledby="waiting-title" className="scroll-mt-24 rounded-[18px] border border-spot/25 bg-spot/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-5 pt-4 pb-3">
        <div>
          <h2 id="waiting-title" className="flex items-center gap-2 text-[15px] font-[550] text-ink">
            Waiting for you
            {count > 0 && <span className="numeric rounded-full bg-spot/15 px-2 py-px text-[11.5px] text-spot">{count}</span>}
          </h2>
          <p className="mt-0.5 text-body-13 text-ink-muted">AI finished these. Nothing goes out until you approve it.</p>
        </div>
        {filter && (
          <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5">
            {[{ k: null, label: "All", count: items.length }, ...kinds.map((x) => ({ k: x.k, label: WAITING_LABEL[x.k], count: x.count }))].map((x) => (
              <button
                key={x.label}
                type="button"
                aria-pressed={active === x.k}
                onClick={() => { setKind(x.k); setAll(false); }}
                className={`min-h-8 cursor-pointer rounded-full px-3 text-[12px] transition-colors ${active === x.k ? "bg-white/[0.1] text-ink" : "text-ink-muted ring-1 ring-white/[0.08] hover:text-ink"} ${FOCUS}`}
              >
                {x.label} <span className="numeric opacity-70">{x.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <ul className="border-t border-white/[0.06]">
        {shown.map((i, at) => (
          <li key={i.id} className="flex flex-col gap-2.5 border-t border-white/[0.06] px-5 py-3.5 first:border-t-0 sm:flex-row sm:items-center sm:gap-4">
            <span className="shrink-0 sm:w-24"><Tag>{KIND_ONE[i.kind]}</Tag></span>
            <span className="min-w-0 flex-1">
              <span className="block text-body-13 font-[550] text-ink sm:truncate">{i.title}</span>
              <span className="mt-0.5 flex items-center gap-2 text-[12px] text-ink-muted">
                {i.state === "working" && <span aria-hidden className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-spot" />}
                <span className="min-w-0 [overflow-wrap:anywhere]">{i.detail}</span>
              </span>
            </span>
            <Link href={i.href} aria-label={`${i.button}: ${i.title}`} className={`${i.state === "review" ? (at === 0 ? BTN_PRIMARY : BTN_SECONDARY) : BTN_QUIET} min-h-9 shrink-0 self-start sm:self-auto`}>
              {i.button}
              {i.state !== "working" && <ArrowRightIcon size={13} />}
            </Link>
          </li>
        ))}
      </ul>
      {list.length > SHOW && (
        <div className="border-t border-white/[0.06] px-3 py-1.5">
          <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`${BTN_QUIET} min-h-9`}>
            {all ? "Show less" : `Show ${list.length - SHOW} more`}
          </button>
        </div>
      )}
    </section>
  );
}
