import type { ReactNode } from "react";

/* The answer before the proof (Peec's headline, made the first thing on
   every Visibility page): one sentence that says where you stand, one
   line on what it means, and your place as a badge. */

export type VerdictTone = "good" | "mid" | "bad";

const RING: Record<VerdictTone, string> = {
  good: "border-[#4fd1a5]/60 text-[#4fd1a5] shadow-[0_0_32px_-6px_rgb(79_209_165/0.55)]",
  mid: "border-accent/60 text-accent shadow-[0_0_32px_-6px_rgb(255_255_255/0.55)]",
  bad: "border-danger/60 text-danger shadow-[0_0_32px_-6px_rgb(240_96_96/0.45)]",
};

const GLOW: Record<VerdictTone, string> = {
  good: "rgb(79 209 165 / 0.10)",
  mid: "rgb(255 255 255 / 0.12)",
  bad: "rgb(240 96 96 / 0.09)",
};

export default function Verdict({
  badge,
  badgeSub,
  tone,
  headline,
  sub,
  action,
}: {
  /** Big text in the badge, e.g. "#2". */
  badge: ReactNode;
  /** Small text under it, e.g. "of 14". */
  badgeSub?: ReactNode;
  tone: VerdictTone;
  headline: ReactNode;
  sub?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section
      aria-label="Verdict"
      className="rr-card-in relative flex flex-wrap items-center gap-4 overflow-hidden rounded-[18px] border border-white/[0.07] px-5 py-4 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.05)] sm:flex-nowrap sm:px-6"
      style={{ background: `radial-gradient(600px 160px at 0% 50%, ${GLOW[tone]}, transparent 70%), linear-gradient(180deg, rgb(255 255 255 / 0.03), rgb(255 255 255 / 0.01))` }}
    >
      <span className={`rr-pop flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full border-2 bg-[#111111] [--d:150ms] ${RING[tone]}`}>
        <span className="numeric text-[17px] leading-none font-[600] tracking-[-0.02em]">{badge}</span>
        {badgeSub && <span className="numeric mt-0.5 text-[9px] font-[550] text-ink-muted">{badgeSub}</span>}
      </span>
      {/* phones: the words take the whole row beside the badge, a button goes under them */}
      <div className="min-w-0 flex-[1_1_calc(100%-4.5rem)] sm:flex-1">
        <p className="text-[16px] leading-7 font-[550] tracking-[-0.012em] text-ink sm:text-[18px]">{headline}</p>
        {sub && <p className="mt-0.5 text-body-13 text-ink-secondary">{sub}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </section>
  );
}
