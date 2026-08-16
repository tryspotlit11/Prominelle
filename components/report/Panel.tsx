import type { ReactNode } from "react";

/* The unit the whole category is built from: a hairline box with a tiny
   uppercase label across the top and dense data underneath. Trakkr's
   RANKINGS / TOP PROMPTS / SITE HEALTH boxes and Otterly's Brand Ranking
   card are the same object.

   The label sits inside the panel rather than floating above it as a
   section heading — that's what lets four blocks share a screen instead of
   stacking into a scroll. */

export default function Panel({
  label,
  meta,
  children,
  flush = false,
  className = "",
}: {
  label: string;
  meta?: ReactNode;
  children: ReactNode;
  /* tables bring their own horizontal padding */
  flush?: boolean;
  className?: string;
}) {
  return (
    <section
      className={`flex flex-col overflow-hidden rounded-card border border-hairline bg-surface ${className}`}
    >
      <header className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-2.5 sm:px-5">
        <h2 className="label-mono text-ink-faint">{label}</h2>
        {meta && <span className="label-mono text-ink-faint">{meta}</span>}
      </header>
      <div className={flush ? "flex-1" : "flex-1 px-4 py-4 sm:px-5"}>
        {children}
      </div>
    </section>
  );
}
