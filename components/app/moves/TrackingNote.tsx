"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/components/app/features/ui";
import type { TrackingState } from "@/lib/tracking";

/* What stands between a live move or page and its result (20 Dec): weekly
   checks switched off, or a question no scan asks. One line and one button
   each; nothing shows when all is well. */
export default function TrackingNote({ t, live = true }: { t: TrackingState | null; live?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  if (!t || (t.on && t.missing.length === 0)) return null;

  async function send(url: string, method: string, bodies: object[]) {
    setBusy(true);
    setErr(null);
    try {
      for (const body of bodies) {
        const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) throw new Error(data.error || "That didn't work. Try again.");
      }
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "That didn't work. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const room = t.limit - t.used >= t.missing.length;
  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-[#e5b567]/30 bg-[#e5b567]/[0.06] px-4 py-3">
      {!t.on && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 text-body-13 text-ink">
            Weekly checks are off.{" "}
            <span className="text-ink-secondary">{live ? "Without them we can't show if this worked." : "Without them no move can show a result."}</span>
          </p>
          {t.canTrack ? (
            <button type="button" disabled={busy} onClick={() => send("/api/clients", "PATCH", [{ id: t.clientId, trackingEnabled: true }])} className={`${BTN_PRIMARY} min-h-9 shrink-0`}>
              {busy ? "Turning on…" : "Turn on"}
            </button>
          ) : (
            <Link href="/app/upgrade?feature=tracking" className={`${BTN_PRIMARY} min-h-9 shrink-0`}>Upgrade</Link>
          )}
        </div>
      )}
      {t.missing.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 text-body-13 text-ink">
            {t.missing.length === 1 ? <>We don&apos;t ask ChatGPT “{t.missing[0]}” yet.</> : <>We don&apos;t ask ChatGPT {t.missing.length} of these questions yet.</>}{" "}
            {!room && <span className="text-ink-secondary">{t.used} of {t.limit} questions used. Stop one to make room.</span>}
          </p>
          {room ? (
            <button type="button" disabled={busy} onClick={() => send("/api/prompts/track", "POST", t.missing.map((question) => ({ domain: t.domain, question, topic: t.topic })))} className={`${BTN_SECONDARY} min-h-9 shrink-0`}>
              Track it
            </button>
          ) : (
            <Link href="/app/prompts#prompts-title" className={`${BTN_SECONDARY} min-h-9 shrink-0`}>Make room</Link>
          )}
        </div>
      )}
      {err && <p role="alert" className="text-[13px] text-danger">{err}</p>}
    </div>
  );
}
