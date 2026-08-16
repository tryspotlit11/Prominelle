import type { ReactNode } from "react";

type Variant = "plate" | "raised" | "accent" | "flush";

const VARIANTS: Record<Variant, string> = {
  /* the default panel — hairline on surface, no drop shadow */
  plate: "border border-hairline bg-surface",
  /* one step up the elevation ladder; the inner highlight does the lifting */
  raised: "border border-hairline-strong bg-surface-raised shadow-panel",
  accent: "border border-accent-medium bg-accent-soft",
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
