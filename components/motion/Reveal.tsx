"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** Blur-in reads more expensive but is paint-heavy — headlines only. */
  blur?: boolean;
};

/* Replaces the old IntersectionObserver + 1200ms fail-safe wrapper.
   Motion serialises `initial` as an inline style during SSR, so there's no
   hydration gap where content could get stranded invisible. */
export default function Reveal({
  children,
  delay = 0,
  className,
  blur = false,
}: Props) {
  return (
    <m.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 14, filter: blur ? "blur(8px)" : "blur(0px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{
        duration: 0.62,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </m.div>
  );
}
