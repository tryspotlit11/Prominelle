"use client";

import * as m from "motion/react-m";
import CountUp from "@/components/motion/CountUp";

/* A 270° arc with a 90° gap at the bottom — the Lighthouse / Apple Watch
   convention. A full 360° ring reads as a loading spinner and a 180°
   semicircle reads as a car speedometer; 270° is what reads as an instrument. */
const CX = 100;
const CY = 100;
const R = 78;
const START = 135; // bottom-left
const SWEEP = 270;

/* Rounded to 3dp deliberately: Node and V8-in-the-browser disagree on the
   last bit of Math.cos/sin, and React serialises those raw floats into the
   SSR markup — which shows up as a hydration mismatch on every tick. */
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const polar = (deg: number, radius: number) => {
  const rad = (deg * Math.PI) / 180;
  return [
    r3(CX + radius * Math.cos(rad)),
    r3(CY + radius * Math.sin(rad)),
  ] as const;
};

const [SX, SY] = polar(START, R);
const [EX, EY] = polar(START + SWEEP, R);
const ARC = `M ${SX} ${SY} A ${R} ${R} 0 1 1 ${EX} ${EY}`;

const TICKS = Array.from({ length: 11 }, (_, i) => i * 10);

/* One hue, three chroma steps — signal strength, not a traffic light.
   Contrast rises with the score (5.0 → 6.8 → 10.4 : 1), so a weak score
   literally reads dimmer, and the band is still distinguishable in
   greyscale. The verdict label carries the semantics either way. */
function band(score: number) {
  if (score >= 60) return { color: "var(--signal-high)", label: "Strong signal" };
  if (score >= 30) return { color: "var(--signal-mid)", label: "Faint signal" };
  return { color: "var(--signal-low)", label: "No signal" };
}

export default function ScoreGauge({
  score,
  size = 208,
  caption,
}: {
  score: number;
  size?: number;
  caption?: string;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const { color, label } = band(clamped);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 200 200" width={size} height={size} className="overflow-visible">
          {/* Ticks. Major every 25 — they're what turn a progress ring into a dial. */}
          {TICKS.map((v) => {
            const major = v % 25 === 0;
            const deg = START + (v / 100) * SWEEP;
            const [x1, y1] = polar(deg, 90);
            const [x2, y2] = polar(deg, major ? 98 : 94);
            return (
              <line
                key={v}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--ink)"
                strokeOpacity={major ? 0.22 : 0.1}
                strokeWidth={major ? 1.5 : 1}
                strokeLinecap="round"
              />
            );
          })}

          {/* Track sits at ~5% — the moment it competes with the value it
              stops reading as an instrument and starts reading as a bar. */}
          <path
            d={ARC}
            fill="none"
            stroke="var(--ink)"
            strokeOpacity={0.07}
            strokeWidth={11}
          />

          {/* pathLength=1 lets dashoffset be a plain 0–1 fraction */}
          <m.path
            d={ARC}
            pathLength={1}
            fill="none"
            stroke={color}
            strokeWidth={11}
            strokeLinecap="round"
            strokeDasharray="1 1"
            initial={{ strokeDashoffset: 1 }}
            whileInView={{ strokeDashoffset: 1 - clamped / 100 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ filter: `drop-shadow(0 0 10px ${color}40)` }}
          />
        </svg>

        {/* Only the number lives inside the ring. The strongest gauges put the
            qualitative label outside; doing both reads cluttered. */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <CountUp
            target={clamped}
            duration={1.2}
            className="text-display-48 leading-none text-ink"
          />
          <span className="label-mono mt-1.5 text-ink-faint">/ 100</span>
        </div>
      </div>

      <div className="mt-5 flex flex-col items-center gap-1.5">
        <span
          className="label-mono border px-2.5 py-1"
          style={{
            color,
            borderColor: `color-mix(in oklab, ${color} 25%, transparent)`,
            background: `color-mix(in oklab, ${color} 12%, transparent)`,
          }}
        >
          {label}
        </span>
        {caption && (
          <span className="text-body-13 text-ink-muted">{caption}</span>
        )}
      </div>
    </div>
  );
}
