"use client";

import { useEffect, useRef } from "react";

type Props = {
  target: number;
  duration?: number;
  className?: string;
  suffix?: string;
  /** Digits after the decimal point. */
  decimals?: number;
};

/* expo-ish ease-out, same curve family as --ease-out */
const ease = (t: number) => 1 - Math.pow(1 - t, 4);

export default function CountUp({
  target,
  duration = 1.2,
  className,
  suffix = "",
  decimals = 0,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (now: number) => {
          const p = Math.min((now - t0) / (duration * 1000), 1);
          node.textContent = (target * ease(p)).toFixed(decimals) + suffix;
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.5 },
    );
    io.observe(node);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, duration, suffix, decimals]);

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
