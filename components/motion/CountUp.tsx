"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

type Props = {
  target: number;
  duration?: number;
  className?: string;
  suffix?: string;
  /** Digits after the decimal point. */
  decimals?: number;
};

export default function CountUp({
  target,
  duration = 1.2,
  className,
  suffix = "",
  decimals = 0,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (!inView) return;

    if (reduced) {
      node.textContent = target.toFixed(decimals) + suffix;
      return;
    }

    const controls = animate(0, target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        node.textContent = v.toFixed(decimals) + suffix;
      },
    });
    return () => controls.stop();
  }, [inView, target, duration, suffix, decimals, reduced]);

  return (
    /* `numeric` restates the full feature list — a bare fontVariantNumeric
       would be overridden by the inherited font-feature-settings. */
    <span ref={ref} className={`numeric ${className ?? ""}`}>
      {/* SSR renders the final value so there's no CLS and no empty flash */}
      {target.toFixed(decimals)}
      {suffix}
    </span>
  );
}
