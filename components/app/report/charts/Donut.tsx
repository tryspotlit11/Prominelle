"use client";

import { useState } from "react";

/* Part-of-whole ring with the total in the middle (Otterly's "Domain
   sources"). Segments are separated by a 2px surface gap, draw in one after
   another, and the legend beside it carries every value — the ring is
   never the only way to read a number. */

export interface DonutSegment {
  key: string;
  label: string;
  color: string;
  value: number;
}

const SIZE = 184;
const R = 74;
const STROKE = 20;
const GAP_DEG = 1.6;

function arc(startDeg: number, endDeg: number) {
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  /* Rounded so server and browser print identical numbers (trig can differ
     in the last digit between engines, which breaks hydration). */
  const round = (v: number) => Math.round(v * 100) / 100;
  const x1 = round(cx + R * Math.cos(rad(startDeg)));
  const y1 = round(cy + R * Math.sin(rad(startDeg)));
  const x2 = round(cx + R * Math.cos(rad(endDeg)));
  const y2 = round(cy + R * Math.sin(rad(endDeg)));
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M${x1},${y1} A${R},${R} 0 ${large} 1 ${x2},${y2}`;
}

export default function Donut({
  segments,
  total,
  totalLabel,
}: {
  segments: DonutSegment[];
  total: number;
  totalLabel: string;
}) {
  const [active, setActive] = useState<string | null>(null);
  const sum = segments.reduce((a, s) => a + s.value, 0) || 1;
  const shown = segments.filter((s) => s.value > 0);
  const focus = shown.find((s) => s.key === active) ?? null;

  let cursor = 0;
  const arcs = shown.map((s, i) => {
    const sweep = (s.value / sum) * 360;
    const start = cursor + (shown.length > 1 ? GAP_DEG / 2 : 0);
    const end = cursor + sweep - (shown.length > 1 ? GAP_DEG / 2 : 0);
    cursor += sweep;
    return { ...s, d: sweep >= 359.9 ? null : arc(start, Math.max(start + 0.5, end)), i };
  });

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} role="img" aria-label={`${totalLabel}: ${total}. Breakdown in the legend.`}>
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="rgb(255 255 255 / 0.05)" strokeWidth={STROKE} />
          {arcs.map((a) =>
            a.d === null ? (
              <circle key={a.key} cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={a.color} strokeWidth={STROKE} />
            ) : (
              <path
                key={a.key}
                d={a.d}
                fill="none"
                stroke={a.color}
                strokeWidth={active === a.key ? STROKE + 5 : STROKE}
                pathLength={1}
                className="rr-draw cursor-default transition-[stroke-width,opacity] duration-150"
                style={{
                  ["--d" as string]: `${150 + a.i * 110}ms`,
                  opacity: active && active !== a.key ? 0.35 : 1,
                }}
                onMouseEnter={() => setActive(a.key)}
                onMouseLeave={() => setActive(null)}
              />
            ),
          )}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="numeric text-[24px] leading-none font-[550] tracking-[-0.02em] text-ink">
            {focus ? `${Math.round((focus.value / sum) * 100)}%` : total}
          </span>
          <span className="mt-1.5 max-w-[7.5rem] text-[11px] leading-4 text-ink-muted">
            {focus ? focus.label : totalLabel}
          </span>
        </div>
      </div>

      <ul className="flex w-full min-w-0 flex-col gap-1">
        {shown.map((s) => (
          <li key={s.key}>
            <button
              type="button"
              onMouseEnter={() => setActive(s.key)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(s.key)}
              onBlur={() => setActive(null)}
              className={`flex min-h-8 w-full cursor-default items-center gap-2.5 rounded-md px-1.5 text-left text-body-13 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                active === s.key ? "bg-white/[0.04]" : ""
              }`}
            >
              <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: s.color }} />
              <span className="min-w-0 flex-1 truncate text-ink-secondary">{s.label}</span>
              <span className="numeric text-ink">{Math.round((s.value / sum) * 100)}%</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
