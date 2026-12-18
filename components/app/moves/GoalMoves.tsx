"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRightIcon, CheckIcon } from "@/components/app/features/icons";
import { BTN_QUIET, FOCUS } from "@/components/app/features/ui";
import { QUICK_MIN, type Move } from "@/lib/moves/types";
import { KindTag, LiveBadge, MoveStatus, Rivals } from "./parts";

/* One goal's moves on its own Improve page (Get listed, Facts, Content,
   Site check). Same shape everywhere, Peec/Otterly style but short:
     Doing      accepted or picked this week
     Suggested  best first, one click to Accept (max 10, the rest wait)
     Live       shipped and being measured, or earned
   Opening a row shows the evidence, the draft and "Do it with AI". */

export function impactOf(m: Move, list: Move[]): "High" | "Medium" | "Low" {
  const rank = list.filter((x) => x.score > m.score).length / Math.max(1, list.length);
  return rank < 0.3 ? "High" : rank < 0.7 ? "Medium" : "Low";
}

export default function GoalMoves({ moves: given, week, empty, max = 10 }: { moves: Move[]; week: string; empty: string; max?: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  /* accepted here: shown in Doing at once, before the page refreshes */
  const [added, setAdded] = useState<string[]>([]);
  const moves = given.map((m) => (added.includes(m.id) && m.status === "new" ? { ...m, status: "in_progress" as const } : m));

  const live = moves.filter((m) => m.status === "measuring" || m.status === "done");
  const doing = moves.filter((m) => m.status === "in_progress" || (m.status === "new" && m.pickedWeek === week)).sort((a, b) => b.score - a.score);
  const suggested = moves.filter((m) => m.status === "new" && m.pickedWeek !== week).sort((a, b) => b.score - a.score);
  const shown = suggested.slice(0, max);

  async function accept(id: string) {
    setBusy(id);
    setErr(null);
    const res = await fetch(`/api/moves/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "accept" }) }).catch(() => null);
    setBusy(null);
    if (!res?.ok) setErr("Couldn't add it. Try again.");
    else {
      setAdded((a) => [...a, id]);
      router.refresh();
    }
  }

  if (live.length + doing.length + suggested.length === 0) {
    return <p className="rounded-[14px] border border-dashed border-white/[0.09] px-5 py-6 text-body-13 text-ink-secondary">{empty}</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      {err && <p className="text-[13px] text-danger">{err}</p>}
      {doing.length > 0 && (
        <Group title="Doing" sub="Picked for this week or accepted by you.">
          {doing.map((m) => (
            <Row key={m.id} m={m} list={moves} />
          ))}
        </Group>
      )}
      {shown.length > 0 && (
        <Group title="Suggested" sub={suggested.length > max ? `Best ${max} of ${suggested.length}, highest impact first. Accept one to put it on your to-do.` : "Highest impact first. Accept one to put it on your to-do."}>
          {shown.map((m) => (
            <Row
              key={m.id}
              m={m}
              list={moves}
              action={
                <button type="button" onClick={() => accept(m.id)} disabled={busy !== null} className={`${BTN_QUIET} min-h-8 px-2.5`}>
                  <CheckIcon size={12} />
                  {busy === m.id ? "Adding…" : "Accept"}
                </button>
              }
            />
          ))}
        </Group>
      )}
      {live.length > 0 && (
        <Group title="Live" sub="Shipped. Each scan asks their questions again until the receipt lands.">
          {live.map((m) => (
            <Row key={m.id} m={m} list={moves} />
          ))}
        </Group>
      )}
    </div>
  );
}

function Group({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <div>
        <h2 className="text-[13px] font-[550] text-ink">{title}</h2>
        <p className="text-[12px] text-ink-muted">{sub}</p>
      </div>
      <ul className="overflow-hidden rounded-[16px] border border-white/[0.07] bg-white/[0.012]">{children}</ul>
    </section>
  );
}

function Row({ m, list, action }: { m: Move; list: Move[]; action?: React.ReactNode }) {
  const impact = impactOf(m, list);
  const isLive = m.status === "measuring" || m.status === "done";
  const t = m.evidence.targets.length;
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/[0.06] px-4 py-3 first:border-t-0 sm:px-5">
      <KindTag m={m} />
      <Link href={`/app/moves/${m.id}`} className={`min-w-0 flex-1 ${FOCUS}`}>
        <span className="block truncate text-body-13 font-[500] text-ink hover:underline">{m.title}</span>
        <span className="block truncate text-[12px] text-ink-muted">
          {t > 0 && `${t} ${t === 1 ? "question" : "questions"} · `}~{m.effortMin} min{m.effortMin <= QUICK_MIN ? " · quick" : ""}
        </span>
      </Link>
      <Rivals rivals={m.evidence.rivals} size={16} />
      {!isLive && <span className={`text-[12px] ${impact === "High" ? "text-[#4fd1a5]" : "text-ink-muted"}`}>{impact} impact</span>}
      {isLive && m.status === "measuring" ? <LiveBadge check={m.check} /> : <MoveStatus m={m} />}
      {action ?? (
        <Link href={`/app/moves/${m.id}`} aria-label={`Open ${m.title}`} className={`${BTN_QUIET} min-h-8 px-2`}>
          <ArrowRightIcon size={13} />
        </Link>
      )}
    </li>
  );
}
