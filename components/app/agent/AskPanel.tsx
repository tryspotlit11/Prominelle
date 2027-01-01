"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SparkIcon } from "@/components/app/features/icons";
import { BTN_QUIET, FOCUS } from "@/components/app/features/ui";
import { Icon } from "@/components/app/shell/icons";
import type { AgentBrand, AgentStarter } from "@/lib/moves/brand-agent";
import AgentChat from "./AgentChat";

/* Ask AI on every page (31 Dec): one button in the corner, the same chat
   beside the work. It knows the page that is open. The full page (/app/agent)
   stays; there, and while an article is being edited, the corner button
   steps aside (the editor has its own in the top bar). */

const OPEN = "prominelle-ask-ai";
/** Open the panel from anywhere. */
export const openAskAi = () => window.dispatchEvent(new Event(OPEN));

type Meta = Pick<AgentBrand, "brand" | "domain" | "ready" | "starters"> & { left: number | null };

/** What people ask on the page they are on. */
function pageStarters(path: string): AgentStarter[] {
  if (/^\/app\/moves\/[0-9a-f-]{36}/.test(path))
    return [
      { title: "Explain this simply", detail: "What it is and why it helps", ask: "Explain this recommendation in simple words. Why does it help?" },
      { title: "Is it worth my time?", detail: "Honest answer from your data", ask: "Is this one worth my time now, or should I do something else first?" },
    ];
  if (/^\/app\/content\/[0-9a-f-]{36}/.test(path))
    return [
      { title: "What should I check?", detail: "Before this page goes out", ask: "What should I check on this page before I publish it?" },
      { title: "Is anything missing?", detail: "Against what AI looks for", ask: "What is missing from this page for AI to quote it?" },
    ];
  if (/^\/app\/prompts\/./.test(path))
    return [
      { title: "Why don't they name us?", detail: "On this question", ask: "Why doesn't AI name us for this question, and what would change that?" },
      { title: "Write a page for it", detail: "I'll ask before I start", ask: "Write a page for this question." },
    ];
  return [];
}

export default function AskPanel({ brandKey }: { /** another brand = another chat */ brandKey: string | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [err, setErr] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const hidden = path === "/app/agent" || path.startsWith("/app/agent/");

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);
  useEffect(() => {
    setMeta(null);
    setErr(false);
  }, [brandKey]);
  useEffect(() => {
    if (hidden) setOpen(false);
  }, [hidden]);

  useEffect(() => {
    if (!open || meta || err) return;
    let live = true;
    fetch("/api/agent", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d: Meta) => live && setMeta(d))
      .catch(() => live && setErr(true));
    return () => {
      live = false;
    };
  }, [open, meta, err]);

  /* focus goes in, Escape closes, focus comes back */
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && panel.current?.contains(document.activeElement)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      (back?.isConnected && back !== document.body ? back : button.current)?.focus({ preventScroll: true });
    };
  }, [open]);

  if (hidden) return null;
  const extra = pageStarters(path);
  return (
    <>
      {!open && (
        <button
          ref={button}
          type="button"
          onClick={() => setOpen(true)}
          className={`fixed right-4 bottom-4 z-40 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/[0.14] bg-[#1a1a1a] px-4 text-body-13 font-[550] text-ink shadow-[0_16px_40px_-12px_rgb(0_0_0/0.9)] transition-colors hover:border-white/[0.26] sm:right-6 sm:bottom-6 ${FOCUS}`}
        >
          <span className="text-[#ffd68c]"><SparkIcon size={15} /></span>
          Ask AI
        </button>
      )}
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label="Ask AI"
          tabIndex={-1}
          className="fixed inset-y-0 right-0 z-[80] flex w-full flex-col border-l border-white/[0.1] bg-[#121212] shadow-[-30px_0_80px_-30px_rgb(0_0_0/0.9)] outline-none sm:w-[420px]"
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.07] pr-2 pl-5">
            <p className="flex items-center gap-2 text-body-15 font-[550] text-ink"><span className="text-[#ffd68c]"><SparkIcon size={15} /></span>Ask AI</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close Ask AI" className={`${BTN_QUIET} h-10 w-10 !px-0`}>
              <Icon name="close" size={18} />
            </button>
          </div>
          {meta?.ready ? (
            <AgentChat key={meta.domain} compact page={path} brand={meta.brand} domain={meta.domain} starters={[...extra, ...meta.starters].slice(0, 4)} left={meta.left} onNavigate={() => { if (window.innerWidth < 640) setOpen(false); }} />
          ) : (
            <div className="flex flex-col items-start gap-3 px-5 py-6 text-body-13 text-ink-secondary">
              {err ? (
                <>
                  <p>Ask AI didn&apos;t load.</p>
                  <button type="button" onClick={() => setErr(false)} className={BTN_QUIET}>Try again</button>
                </>
              ) : meta ? (
                <p>Run your first scan. The AI works from your real answers, so it needs one.</p>
              ) : (
                <p role="status" className="flex items-center gap-2"><span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ffd68c]" />Reading your data…</p>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
