import Link from "next/link";
import type { ReactNode } from "react";
import { CTA } from "@/lib/site-data";

/* Small shared pieces for the trust pages (/method, /compare, /changelog,
   /ai-facts). Labels come only from CTA in lib/site-data. */

export function HeroActions() {
  return (
    <>
      <Link
        href={CTA.primaryHref}
        className="btn-primary group inline-flex h-10 items-center gap-2 rounded-[10px] px-5 text-body-15 font-[500] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {CTA.primary}
        <Arrow />
      </Link>
      <Link
        href={CTA.secondaryHref}
        className="btn-ghost inline-flex h-10 items-center rounded-[10px] px-5 text-body-15 font-[500] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {CTA.secondary}
      </Link>
    </>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`transition-transform duration-200 group-hover:translate-x-0.5 ${className}`}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/* A dated stamp: every trust page says when it was last checked. */
export function DateStamp({ label, date, className = "" }: { label: string; date: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-body-13 text-ink-secondary ${className}`}
    >
      <span className="relative flex h-1.5 w-1.5" aria-hidden>
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      </span>
      {label} <time className="font-[500] text-ink">{date}</time>
    </span>
  );
}

export type MarkKind = "yes" | "no" | "partial";

const MARK_LABEL: Record<MarkKind, string> = { yes: "Yes", no: "No", partial: "Partly" };

/* Check / cross / partly. Always paired with text in the cell, never alone,
   and always announced to screen readers. */
export function Mark({ kind, className = "" }: { kind: MarkKind; className?: string }) {
  const tone =
    kind === "yes"
      ? "bg-accent/15 text-accent"
      : kind === "partial"
        ? "bg-white/[0.07] text-ink-secondary"
        : "bg-white/[0.04] text-ink-faint";
  return (
    <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${tone} ${className}`}>
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {kind === "yes" && <path d="M20 6L9 17l-5-5" />}
        {kind === "no" && <path d="M7 7l10 10M17 7L7 17" />}
        {kind === "partial" && <path d="M6 12h12" />}
      </svg>
      <span className="sr-only">{MARK_LABEL[kind]}:</span>
    </span>
  );
}

/* A plain bullet list with accent ticks or muted dashes. */
export function TickList({ items, tone = "yes" }: { items: ReactNode[]; tone?: "yes" | "no" }) {
  return (
    <ul className="space-y-3">
      {items.map((t, k) => (
        <li key={k} className="flex gap-3 text-body-15 text-ink-secondary">
          <Mark kind={tone === "yes" ? "yes" : "no"} className="mt-0.5" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
