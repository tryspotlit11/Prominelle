"use client";

import Link from "next/link";
import { useState } from "react";
import Favicon from "@/components/home/Favicon";
import { FOCUS } from "@/components/app/features/ui";

/* Settings → Brands & emails: one switch per brand. The weekly check and
   the weekly email are one thing: every 7 days the brand is checked again
   and the result is emailed. Same endpoint as Tracking, so both stay in
   step. */

export interface BrandEmailRow {
  id: string;
  name: string;
  domain: string;
  tracking: boolean;
  lastCheck: string | null;
}

export default function BrandEmails({ rows }: { rows: BrandEmailRow[] }) {
  const [state, setState] = useState(rows);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; href?: string } | null>(null);

  async function toggle(row: BrandEmailRow) {
    const next = !row.tracking;
    setBusy(row.id);
    setMessage(null);
    try {
      const res = await fetch("/api/clients", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, trackingEnabled: next }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string; upgradeUrl?: string };
        setMessage({ text: body.error || `Couldn't update ${row.name}. Please try again.`, href: body.upgradeUrl });
        return;
      }
      setState((prev) => prev.map((r) => (r.id === row.id ? { ...r, tracking: next } : r)));
      setMessage({ text: next ? `Weekly checks and emails are on for ${row.name}.` : `Weekly checks and emails are off for ${row.name}.` });
    } catch {
      setMessage({ text: `Couldn't update ${row.name}. Check your connection and try again.` });
    } finally {
      setBusy(null);
    }
  }

  if (state.length === 0) {
    return (
      <div className="px-5 py-6 text-body-13 text-ink-muted sm:px-6">
        No brands yet.{" "}
        <Link href="/scan" className="text-ink underline underline-offset-4 hover:text-ink-secondary">
          Scan your first brand
        </Link>
      </div>
    );
  }

  return (
    <>
      {state.map((r) => (
        <div key={r.id} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
          <Favicon domain={r.domain} size={22} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-body-13 font-[550] text-ink">{r.name}</p>
            <p className="truncate text-[12px] text-ink-muted">
              {r.domain}
              {r.lastCheck && <> · last checked {new Date(r.lastCheck).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}</>}
            </p>
          </div>
          <span className="hidden text-[12px] text-ink-muted sm:inline">{r.tracking ? "Weekly · on" : "Off"}</span>
          <button
            type="button"
            role="switch"
            aria-checked={r.tracking}
            aria-label={`Weekly check and email for ${r.name}`}
            disabled={busy === r.id}
            onClick={() => toggle(r)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 disabled:opacity-50 ${
              r.tracking ? "bg-[#4fd1a5]" : "bg-white/[0.14]"
            } ${FOCUS}`}
          >
            <span
              aria-hidden
              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-150 ${r.tracking ? "translate-x-[22px]" : "translate-x-[2px]"}`}
            />
          </button>
        </div>
      ))}
      <p role="status" aria-live="polite" className={message ? "px-5 py-3 text-[12px] text-ink-secondary sm:px-6" : "sr-only"}>
        {message?.text}
        {message?.href && (
          <>
            {" "}
            <Link href={message.href} className="text-ink underline underline-offset-4">
              See plans
            </Link>
          </>
        )}
      </p>
    </>
  );
}
