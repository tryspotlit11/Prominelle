"use client";

import { useEffect, useRef, useState } from "react";

export default function ShareOfVoice({
  data,
  businessName,
}: {
  data: Record<string, number>;
  businessName: string;
}) {
  const sorted = Object.entries(data).sort((a, b) => b[1] - a[1]);

  // Animate bars when scrolled into view
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="space-y-3" ref={ref}>
      <h3 className="text-lg font-semibold tracking-[-0.01em] text-[var(--ink)]">
        Share of Voice
      </h3>
      <p className="text-sm text-[var(--ink-secondary)]">
        How often each brand is mentioned across all AI responses.
      </p>
      <div className="space-y-3 pt-1">
        {sorted.map(([name, pct], i) => {
          const isYou = name === businessName;
          return (
            <div key={name}>
              <div className="flex justify-between text-sm mb-1.5">
                <span
                  className={
                    isYou
                      ? "font-semibold text-[var(--accent)]"
                      : "text-[var(--ink-secondary)]"
                  }
                >
                  {name}
                  {isYou && " (you)"}
                </span>
                <span
                  className="text-sm text-[var(--ink-muted)]"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {pct}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--surface-alt)] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: inView ? `${Math.max(pct, 2)}%` : "0%",
                    backgroundColor: isYou ? "var(--accent)" : "var(--border-strong)",
                    transition: `width 0.9s var(--ease-out) ${i * 80}ms`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
