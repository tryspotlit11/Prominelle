"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRightIcon, CheckIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, LINK } from "@/components/app/features/ui";
import type { AgentAction } from "@/lib/moves/agent-actions";

export type ActionResult = { ok: true; href: string } | { ok: false };

/* "Shall I start this?": Ask AI can prepare work, never start it alone. */
export default function ActionCard({ action, result, onResult, onNavigate }: { action: AgentAction; result?: ActionResult; onResult: (r: ActionResult) => void; onNavigate?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ text: string; upgrade?: string } | null>(null);
  const sent = useRef(false);

  async function yes() {
    if (sent.current) return;
    sent.current = true;
    setBusy(true);
    setErr(null);
    const res = await fetch(action.request.url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(action.request.body) }).catch(() => null);
    const d = (res ? await res.json().catch(() => ({})) : {}) as { id?: string; error?: string; upgradeUrl?: string };
    setBusy(false);
    if (!res?.ok || (action.done.href.includes("{id}") && !d.id)) {
      sent.current = false;
      setErr({ text: d.error ?? "Couldn't start it. Try again.", upgrade: d.upgradeUrl });
      return;
    }
    onResult({ ok: true, href: action.done.href.replace("{id}", d.id ?? "") });
  }

  if (result && !result.ok) return <p className="text-[12px] text-ink-muted">Not started.</p>;
  return (
    <div role="group" aria-label="Approve this" className="flex flex-col gap-2 rounded-[14px] border border-spot/30 bg-spot/[0.05] p-3.5">
      <p className="text-body-13 font-[550] text-ink">{action.title}</p>
      {result ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[#4fd1a5]"><CheckIcon size={11} />{action.kind === "todo" ? "Added" : action.kind === "rewrite" ? "Done" : "Started"}</span>
          <Link href={result.href} onClick={onNavigate} className={`${BTN_SECONDARY} min-h-9`}>
            {action.done.label}
            <ArrowRightIcon size={13} />
          </Link>
        </div>
      ) : (
        <>
          <p className="text-[12px] leading-5 text-ink-secondary">{action.note}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={yes} disabled={busy} className={`${BTN_PRIMARY} min-h-9 disabled:opacity-60`}>{busy ? "Working…" : action.button}</button>
            <button type="button" onClick={() => onResult({ ok: false })} disabled={busy} className={`${BTN_QUIET} min-h-9`}>No</button>
          </div>
          {err && (
            <p role="alert" className="text-[12px] text-danger">
              {err.text} {err.upgrade && <Link href={err.upgrade} onClick={onNavigate} className={LINK}>See plans</Link>}
            </p>
          )}
        </>
      )}
    </div>
  );
}
