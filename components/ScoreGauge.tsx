"use client";

import { useEffect, useState } from "react";

export default function ScoreGauge({ score }: { score: number }) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;

  // Animate 0 -> score on mount (number count-up + arc sweep)
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const duration = 1200;
    const start = performance.now();
    let raf: number;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * score));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const progress = (display / 100) * circumference;

  const color =
    score >= 60
      ? "var(--score-high)"
      : score >= 30
        ? "var(--score-mid)"
        : "var(--score-low)";

  const label =
    score >= 60 ? "Visible" : score >= 30 ? "Partially visible" : "Invisible";

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <svg width="200" height="200" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="var(--surface-alt)"
            strokeWidth="12"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            transform="rotate(-90 100 100)"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-5xl font-bold tracking-[-0.03em]"
            style={{ color, fontVariantNumeric: "tabular-nums" }}
          >
            {display}
          </span>
          <span className="text-sm text-[var(--ink-muted)] font-medium">/100</span>
        </div>
      </div>
      <span
        className="text-sm font-semibold px-3.5 py-1 rounded-full"
        style={{
          color,
          backgroundColor:
            score >= 60
              ? "rgba(14,159,110,0.09)"
              : score >= 30
                ? "rgba(180,83,9,0.09)"
                : "rgba(220,38,38,0.09)",
        }}
      >
        {label}
      </span>
    </div>
  );
}
