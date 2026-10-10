import type { ReactNode } from "react";

type Tone = "neutral" | "accent" | "present" | "missing" | "quiet";

/* No red. `missing` is deliberately the QUIET state — the urgency in this
   product comes from the counts ("on 1 of 12"), set large, not from painting
   eleven table rows red. A ledger where most rows shout stops being legible,
   and a saturated red on near-black vibrates. Mint pops, neutral recedes;
   the asymmetry does the work. */
const TONES: Record<Tone, string> = {
  neutral: "border-white/[0.08] bg-white/[0.05] text-ink-secondary",
  accent: "border-accent/25 bg-accent/15 text-accent",
  present: "border-accent/25 bg-accent/15 text-accent",
  missing: "border-white/10 bg-transparent text-ink-muted",
  quiet: "border-white/[0.07] bg-transparent text-ink-muted",
};

export default function Chip({
  children,
  tone = "neutral",
  mono = false,
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  mono?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-[3px] ${
        mono ? "font-mono text-[12px]" : "text-[12px] font-[500]"
      } ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
