"use client";

import { useEffect, useRef, useState } from "react";
import { BTN_SECONDARY, FOCUS } from "@/components/app/features/ui";

/* "Share report" on the Overview (bet P2, 9 Nov 2026). One click makes a
   public, read-only link to this scan's report (or reuses the one that
   exists) and copies it, so one message can carry the whole report. The
   panel shows the link, copies it again, and turns it off. */
export default function ShareReport({ scanId, initialUrl }: { scanId: string; initialUrl: string | null }) {
  const [saved, setUrl] = useState(initialUrl);
  /* in dev the page hands a path; the panel only renders in the browser */
  const url = saved && saved.startsWith("/") && typeof window !== "undefined" ? window.location.origin + saved : saved;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setNote("Link copied. Paste it into your message.");
    } catch {
      setNote("Select the link and copy it.");
    }
  }

  async function call(method: "POST" | "DELETE") {
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/share", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scanId }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
      return data;
    } catch (err) {
      setNote(err instanceof Error ? err.message : "Something went wrong. Try again.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    setOpen(true);
    if (url) return copy(url);
    const data = await call("POST");
    if (data?.url) {
      setUrl(data.url);
      await copy(data.url);
    }
  }

  async function turnOff() {
    const data = await call("DELETE");
    if (data) {
      setUrl(null);
      setNote("Link turned off. Anyone who opens it now sees “link not found”.");
    }
  }

  return (
    <div ref={root} className="relative">
      <button type="button" onClick={share} disabled={busy} aria-expanded={open} className={BTN_SECONDARY}>
        <svg aria-hidden width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
          <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </svg>
        {busy && !url ? "Making link…" : "Share report"}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Share this report"
          className="absolute left-0 top-full z-40 sm:left-auto sm:right-0 mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-[14px] border border-white/[0.1] bg-surface-raised p-4 text-body-13 text-ink-secondary shadow-float"
        >
          <p className="font-[550] text-ink">Public link to this scan</p>
          <p className="mt-1">Anyone with the link sees this report, read-only. Not your email, not your other brands.</p>
          {url ? (
            <>
              <div className="mt-3 flex items-center gap-2">
                <input
                  readOnly
                  value={url}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Share link"
                  className={`min-h-9 min-w-0 flex-1 rounded-[9px] border border-white/[0.1] bg-white/[0.03] px-2.5 text-[12px] text-ink ${FOCUS}`}
                />
                <button
                  type="button"
                  onClick={() => copy(url)}
                  className="inline-flex min-h-9 items-center rounded-[9px] bg-accent px-3 font-[550] text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  Copy
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <a href={url} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-hover">
                  Open link
                </a>
                <button type="button" onClick={turnOff} disabled={busy} className={`rounded-md text-ink-muted hover:text-danger ${FOCUS}`}>
                  Turn link off
                </button>
              </div>
            </>
          ) : (
            !busy && (
              <button type="button" onClick={share} className="mt-3 text-accent hover:text-accent-hover">
                Make a new link
              </button>
            )
          )}
          {note && (
            <p role="status" className="mt-3 text-[12px] text-ink-muted">
              {note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
