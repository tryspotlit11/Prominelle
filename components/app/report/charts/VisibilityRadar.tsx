"use client";

import { useState } from "react";
import BrandLogo from "../BrandLogo";
import { pct } from "../format";
import { FOCUS } from "@/components/app/features/ui";
import type { QuestionKind } from "@/lib/report-metrics";

/* The Visibility radar — Prominelle's own chart.

   Each spoke is one kind of buyer question (Discovery, Use case,
   Comparison…); the further out a brand's shape reaches on a spoke, the
   more of those answers name it. You see at a glance which kinds of
   question a rival owns and where you have no shape at all.

   Depth comes from the radar itself: a lit disc, one sweep of the beam on
   load, shapes that rise from the centre. Capped at three brands (you +
   two rivals) — past three, overlapping shapes stop being readable. */

export interface RadarSeries {
  name: string;
  domain: string | null;
  isYou: boolean;
  color: string;
  /** kind → coverage %. */
  values: Record<string, number>;
}

const SIZE = 340;
const C = SIZE / 2;
const R = 118;
const round = (v: number) => Math.round(v * 100) / 100;
/* Side room so long spoke labels ("Alternatives", "Comparison") never clip. */
const PADX = 56;

function point(i: number, n: number, v: number) {
  const a = (Math.PI * 2 * i) / n - Math.PI / 2;
  const r = (Math.max(0, Math.min(100, v)) / 100) * R;
  /* Rounded so server and browser print identical numbers (no hydration drift). */
  return [round(C + r * Math.cos(a)), round(C + r * Math.sin(a))] as const;
}

export default function VisibilityRadar({
  kinds,
  series,
}: {
  kinds: { kind: QuestionKind; answers: number }[];
  series: RadarSeries[];
}) {
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [axis, setAxis] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const n = kinds.length;
  const shown = series.filter((s) => !hidden.has(s.name));

  if (n < 3) {
    return (
      <p className="px-5 pb-6 text-body-13 text-ink-muted sm:px-6">
        The radar needs at least three kinds of question. This range has {n}.
      </p>
    );
  }

  const toggle = (name: string) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end px-5 sm:px-6">
        <button
          type="button"
          aria-pressed={asTable}
          onClick={() => setAsTable((v) => !v)}
          className={`inline-flex min-h-8 cursor-pointer items-center rounded-[8px] px-2.5 text-[12px] font-[500] text-ink-muted transition-colors duration-150 hover:text-ink ${FOCUS}`}
        >
          {asTable ? "Show radar" : "Show as table"}
        </button>
      </div>

      {asTable ? (
        <div className="relative overflow-x-auto px-5 sm:px-6">
          <table className="w-full min-w-[22rem] text-left text-body-13">
            <caption className="sr-only">Visibility rate by question type</caption>
            <thead>
              <tr className="text-[12px] text-ink-muted">
                <th scope="col" className="py-2 pr-3 font-[500]">Question type</th>
                {series.map((s) => (
                  <th key={s.name} scope="col" className="py-2 pr-3 text-right font-[500]">
                    {s.isYou ? "You" : s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {kinds.map((k) => (
                <tr key={k.kind} className="border-t border-white/[0.06]">
                  <th scope="row" className="py-2 pr-3 font-[500] text-ink">{k.kind}</th>
                  {series.map((s) => (
                    <td key={s.name} className="numeric py-2 pr-3 text-right text-ink-secondary">
                      {pct(s.values[k.kind] ?? 0)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative mx-auto w-full max-w-[440px]">
          <svg viewBox={`${-PADX} 0 ${SIZE + PADX * 2} ${SIZE}`} className="block w-full" role="img" aria-label={`Visibility radar by question type for ${shown.map((s) => s.name).join(", ")}. Use "Show as table" for the values.`}>
            <defs>
              <radialGradient id="rr-radar-disc" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#d6e3ff" stopOpacity="0.1" />
                <stop offset="70%" stopColor="#d6e3ff" stopOpacity="0.03" />
                <stop offset="100%" stopColor="#d6e3ff" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="rr-radar-beam" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#d6e3ff" stopOpacity="0" />
                <stop offset="100%" stopColor="#d6e3ff" stopOpacity="0.22" />
              </linearGradient>
              {series.map((s, i) => (
                <radialGradient key={s.name} id={`rr-radar-fill-${i}`} cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor={s.color} stopOpacity={s.isYou ? 0.3 : 0.16} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={s.isYou ? 0.1 : 0.05} />
                </radialGradient>
              ))}
            </defs>

            {/* lit disc */}
            <circle cx={C} cy={C} r={R + 18} fill="url(#rr-radar-disc)" />

            {/* rings */}
            {[25, 50, 75, 100].map((t) => (
              <polygon
                key={t}
                points={kinds.map((_, i) => point(i, n, t).join(",")).join(" ")}
                fill="none"
                stroke={t === 100 ? "rgb(255 255 255 / 0.16)" : "rgb(255 255 255 / 0.07)"}
              />
            ))}
            {[50, 100].map((t) => (
              <text key={t} x={C + 4} y={C - (t / 100) * R + 11} className="numeric fill-ink-faint text-[9px]">
                {t}%
              </text>
            ))}

            {/* spokes */}
            {kinds.map((_, i) => {
              const [x, y] = point(i, n, 100);
              return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke={axis === i ? "rgb(255 255 255 / 0.3)" : "rgb(255 255 255 / 0.07)"} />;
            })}

            {/* one sweep of the beam on load */}
            <g className="rr-sweep" style={{ transformOrigin: `${C}px ${C}px` }}>
              <path d={`M${C},${C} L${C + R + 14},${C} A${R + 14},${R + 14} 0 0 0 ${round(C + (R + 14) * Math.cos(-Math.PI / 5))},${round(C + (R + 14) * Math.sin(-Math.PI / 5))} Z`} fill="url(#rr-radar-beam)" />
            </g>

            {/* shapes, rivals under you */}
            {[...shown].reverse().map((s) => {
              const i = series.indexOf(s);
              const pts = kinds.map((k, j) => point(j, n, s.values[k.kind] ?? 0).join(",")).join(" ");
              return (
                <g key={s.name} className="rr-radar-rise" style={{ transformOrigin: `${C}px ${C}px`, ["--d" as string]: `${250 + i * 160}ms` }}>
                  <polygon
                    points={pts}
                    fill={`url(#rr-radar-fill-${i})`}
                    stroke={s.color}
                    strokeWidth={s.isYou ? 2.5 : 1.75}
                    strokeLinejoin="round"
                    style={s.isYou ? { filter: `drop-shadow(0 0 10px ${s.color}66)` } : undefined}
                  />
                  {kinds.map((k, j) => {
                    const [x, y] = point(j, n, s.values[k.kind] ?? 0);
                    return <circle key={j} cx={x} cy={y} r={axis === j ? 5 : 3.5} fill={s.color} stroke="#121212" strokeWidth={2} />;
                  })}
                </g>
              );
            })}

            {/* axis labels + hover wedges */}
            {kinds.map((k, i) => {
              const [lx, ly] = point(i, n, 124);
              const anchor = Math.abs(lx - C) < 8 ? "middle" : lx > C ? "start" : "end";
              const [x1, y1] = point(i - 0.5, n, 100);
              const [x2, y2] = point(i + 0.5, n, 100);
              return (
                <g key={k.kind}>
                  <text
                    x={lx}
                    y={ly + (ly > C + 4 ? 10 : ly < C - 4 ? -2 : 4)}
                    textAnchor={anchor}
                    className={`text-[11px] ${axis === i ? "fill-ink font-[550]" : "fill-ink-muted"}`}
                  >
                    {k.kind}
                  </text>
                  <path
                    d={`M${C},${C} L${x1},${y1} L${x2},${y2} Z`}
                    fill="transparent"
                    onPointerEnter={() => setAxis(i)}
                    onPointerLeave={() => setAxis(null)}
                  />
                </g>
              );
            })}
          </svg>

          {axis !== null && (
            <div className="pointer-events-none absolute left-1/2 top-2 z-10 w-[210px] -translate-x-1/2 rounded-[12px] border border-white/[0.1] bg-surface-raised/95 p-3 shadow-float backdrop-blur">
              <p className="text-[12px] font-[550] text-ink">{kinds[axis].kind}</p>
              <p className="mb-2 text-[11px] text-ink-muted">{kinds[axis].answers} answers</p>
              <ul className="flex flex-col gap-1.5">
                {[...shown]
                  .sort((a, b) => (b.values[kinds[axis].kind] ?? 0) - (a.values[kinds[axis].kind] ?? 0))
                  .map((s) => (
                    <li key={s.name} className="flex items-center gap-2 text-[12px]">
                      <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                      <span className={`min-w-0 flex-1 truncate ${s.isYou ? "font-[550] text-ink" : "text-ink-secondary"}`}>{s.name}</span>
                      <span className="numeric text-ink">{pct(s.values[kinds[axis].kind] ?? 0)}</span>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 border-t border-white/[0.06] px-5 py-3.5 sm:px-6" aria-label="Legend">
        {series.map((s) => {
          const off = hidden.has(s.name);
          return (
            <li key={s.name}>
              <button
                type="button"
                aria-pressed={!off}
                onClick={() => toggle(s.name)}
                className={`inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-md text-[12px] transition-opacity duration-150 ${off ? "opacity-40" : ""} ${FOCUS}`}
              >
                <span aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: s.color }} />
                <BrandLogo name={s.name} domain={s.domain} size={16} you={s.isYou} />
                <span className={s.isYou ? "font-[550] text-ink" : "text-ink-secondary"}>
                  {s.name}
                  {s.isYou && <span className="text-ink-muted"> (you)</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
