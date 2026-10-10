import type { CSSProperties, ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** ms. Only meaningful with `load` — scroll reveals are paced by position. */
  delay?: number;
  className?: string;
  /** Play once on page load (above the fold) instead of on scroll. */
  load?: boolean;
  /** Kept for call-site compatibility; blur-in was paint-heavy and is gone. */
  blur?: boolean;
};

/* Pure CSS, server-rendered: no motion runtime, no hydration dependency, so
   content is painted in the first frame and never stranded invisible.
   .rise / .reveal live in globals.css (section 6) and switch off entirely
   under prefers-reduced-motion. */
export default function Reveal({ children, delay = 0, className = "", load = false }: Props) {
  return (
    <div
      className={`${load ? "rise" : "reveal"} ${className}`}
      style={load && delay ? ({ "--rise-delay": `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}
