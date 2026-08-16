import type { ReactNode } from "react";

type Tone = "neutral" | "accent" | "present" | "missing" | "quiet";

/* No red. `missing` is deliberately the QUIET state — the urgency in this
   product comes from the counts ("on 1 of 12"), set large, not from painting
   eleven table rows red. A ledger where most rows shout stops being legible,
   and a saturated red on near-black vibrates. Mint pops, neutral recedes;
   the asymmetry does the work. */
const TONES: Record<Tone, string> = {
  neutral: "border-hairline-strong bg-surface-raised text-ink-secondary",
  accent: "border-accent-medium bg-accent-soft text-accent",
  present: "border-accent-medium bg-accent-soft text-accent",
  missing: "border-hairline-strong bg-transparent text-ink-muted",
  quiet: "border-hairline bg-transparent text-ink-muted",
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
      className={`inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-[3px] ${
        mono ? "label-mono" : "text-body-13 font-[510]"
      } ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
