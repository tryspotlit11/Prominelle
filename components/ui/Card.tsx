import type { ReactNode } from "react";

type Variant = "plate" | "raised" | "accent" | "flush";

const VARIANTS: Record<Variant, string> = {
  /* the default panel — hairline on surface, no drop shadow */
  plate: "border border-white/[0.07] bg-white/[0.02]",
  /* one step up the elevation ladder; the inner highlight does the lifting */
  raised: "border border-white/[0.09] bg-surface shadow-panel",
  accent: "border border-accent/25 bg-accent/[0.06]",
  /* no chrome — for grouping only */
  flush: "border border-transparent bg-transparent",
};

export default function Card({
  children,
  variant = "plate",
  className = "",
}: {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <div className={`rounded-card ${VARIANTS[variant]} ${className}`}>
      {children}
    </div>
  );
}
