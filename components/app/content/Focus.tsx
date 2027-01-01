"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import Wordmark from "@/components/chrome/Wordmark";
import { FOCUS } from "@/components/app/features/ui";
import { SparkIcon } from "@/components/app/features/icons";
import { openAskAi } from "@/components/app/agent/AskPanel";

/* Content works in focus mode: the app's sidebar and header go away and
   the page fills the window, like a new tab (RadarKit's article builder
   does the same). Rendered over the app shell, so every route keeps its
   auth and data; Escape-free on purpose (a stray key must never close a
   draft), the way out is the "Content" link. */
export default function Focus({
  crumb,
  right,
  steps,
  stage,
  children,
  wide = false,
}: {
  /** what is being made, after "Content /" */
  crumb?: ReactNode;
  /** actions in the top bar (editor) */
  right?: ReactNode;
  /** "Step 2 of 3" with its bars */
  steps?: { at: number; total: number; label: string };
  /** the 3D stage on the right (setup and progress screens, desktop) */
  stage?: ReactNode;
  children: ReactNode;
  /** full width (editor) instead of the centred column */
  wide?: boolean;
}) {
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-bg" role="dialog" aria-modal="true" aria-label="Content editor">
      <header className="relative z-20 flex h-14 shrink-0 items-center gap-3 border-b border-white/[0.06] bg-bg/90 px-4 backdrop-blur-md sm:px-6">
        <span className="hidden sm:block">
          <Wordmark />
        </span>
        <span aria-hidden className="hidden h-5 w-px bg-white/[0.1] sm:block" />
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-body-13">
          <Link href="/app/content" className={`shrink-0 rounded text-ink-muted transition-colors hover:text-ink ${FOCUS}`}>
            ← Content
          </Link>
          {crumb && (
            <>
              <span aria-hidden className="hidden text-ink-faint sm:inline">/</span>
              <span className="hidden min-w-0 truncate text-ink-secondary sm:block">{crumb}</span>
            </>
          )}
        </nav>
        <span className="flex-1" />
        {steps && (
          <div className="hidden items-center gap-3 md:flex" aria-label={`Step ${steps.at} of ${steps.total}: ${steps.label}`}>
            <span className="text-[12px] text-ink-muted">
              Step {steps.at} of {steps.total}
            </span>
            <span className="flex gap-1" aria-hidden>
              {Array.from({ length: steps.total }, (_, i) => (
                <span key={i} className={`h-1 w-7 rounded-full transition-colors duration-500 ${i < steps.at ? "bg-spot" : "bg-white/[0.1]"}`} />
              ))}
            </span>
          </div>
        )}
        <button type="button" onClick={openAskAi} aria-label="Ask AI" className={`inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 text-[12px] font-[500] text-ink-secondary transition-colors hover:bg-white/[0.05] hover:text-ink ${FOCUS}`}>
          <span className="text-[#ffd68c]"><SparkIcon size={13} /></span>
          <span className="hidden md:inline">Ask AI</span>
        </button>
        {right}
      </header>

      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {stage ? (
          <div className="min-h-full lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
            <div className="relative px-4 pb-28 pt-8 sm:px-8 lg:px-12 lg:pt-12">
              <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[360px]" style={{ background: "radial-gradient(60% 70% at 30% 0%, rgb(214 227 255 / 0.04), transparent 70%)" }} />
              <div className="relative mx-auto w-full max-w-[40rem]">{children}</div>
            </div>
            <aside aria-hidden className="relative hidden lg:block">
              <div className="sticky top-0 h-[calc(100vh-3.5rem)]">{stage}</div>
            </aside>
          </div>
        ) : (
          <div className={`relative mx-auto w-full px-4 pb-28 pt-6 sm:px-6 ${wide ? "max-w-[1480px]" : "max-w-[1100px]"}`}>{children}</div>
        )}
      </div>
    </div>
  );
}

/** The sticky footer bar of a step (Back · Continue). */
export function StepFooter({ left, children }: { left?: ReactNode; children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.07] bg-bg/90 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex max-w-[1100px] items-center gap-3">
        <div className="min-w-0 flex-1 text-body-13 text-ink-muted">{left}</div>
        <div className="flex shrink-0 items-center gap-2">{children}</div>
      </div>
    </div>
  );
}
