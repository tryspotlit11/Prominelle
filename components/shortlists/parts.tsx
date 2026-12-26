import type { ReactNode } from "react";
import Favicon from "@/components/home/Favicon";

/* Small shared pieces of the ChatGPT Shortlist pages. */

/** One dot per answer, filled when the tool was named in it. */
export function AnswerDots({ runs, of }: { runs: number; of: number }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className="flex gap-[3px]">
        {Array.from({ length: of }, (_, i) => (
          <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < runs ? "bg-ink" : "bg-white/15"}`} />
        ))}
      </span>
      <span className="numeric text-body-13 text-ink-muted">
        {runs}/{of}
        <span className="sr-only"> answers</span>
      </span>
    </span>
  );
}

export function ToolLogo({ domain, name, size = 28 }: { domain: string; name: string; size?: number }) {
  return <Favicon domain={domain || name} letter={!domain} size={size} className="!rounded-[8px]" />;
}

export function Block({ id, title, sub, children }: { id: string; title: string; sub?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-16 pt-20 sm:pt-28">
      <h2 id={`${id}-title`} className="max-w-[26ch] text-display-48">{title}</h2>
      {sub && <p className="mt-4 max-w-[60ch] text-body-17 text-ink-secondary">{sub}</p>}
      <div className="mt-8 sm:mt-10">{children}</div>
    </section>
  );
}

export const Chevron = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);
