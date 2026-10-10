"use client";

import { useState } from "react";
import BrandLogo from "../BrandLogo";
import { niceMax, pct } from "../format";
import { quadrantOf, type Quadrant } from "@/lib/report-metrics";

/* Brand visibility index — Otterly's most memorable screen, rebuilt on two
   numbers a scan measures directly:

     x · Coverage    — how often AI names the brand at all
     y · Prominence  — when it does, how often it's in the top 3

   Otterly's y-axis is a modelled "likelihood to buy"; ours is observed.
   Each brand is its own logo, so identity never depends on colour. */

export interface IndexPoint {
  name: string;
  domain: string | null;
  isYou: boolean;
  coverage: number;
  prominence: number;
}

const Q_STYLE: Record<Quadrant, { tone: string; note: string }> = {
  Leader: { tone: "text-[#4fd1a5] border-[#4fd1a5]/35 bg-[#4fd1a5]/[0.08]", note: "Named often, and near the top." },
  "Seen, not chosen": { tone: "text-[#f0a184] border-[#e0795a]/35 bg-[#e0795a]/[0.08]", note: "Named often, but low in the list." },
  Niche: { tone: "text-accent border-accent/35 bg-accent/[0.08]", note: "Rarely named, but ranked high when it is." },
  Invisible: { tone: "text-ink-muted border-white/[0.12] bg-white/[0.03]", note: "Rarely named, and low when it is." },
};

export default function VisibilityIndex({ points }: { points: IndexPoint[] }) {
  const [active, setActive] = useState<string | null>(null);

  const plotted = points.filter((p) => p.coverage > 0);
  const absent = points.filter((p) => p.coverage === 0);
  /* A rate never passes 100%: cap the axis there, or the midpoint (and every
     quadrant label) slides right and a 63% brand reads as "Invisible". */
  const xMax = Math.min(100, niceMax(Math.max(10, ...plotted.map((p) => p.coverage)) * 1.1));
  const xMid = xMax / 2;
  const rows = [...points].sort((a, b) => b.coverage - a.coverage || b.prominence - a.prominence);

  return (
    <div className="grid gap-6 px-5 pb-5 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* Plot */}
      <div className="flex gap-3">
        <div className="flex w-5 items-center justify-center">
          <span className="-rotate-90 whitespace-nowrap text-[11px] text-ink-muted">Top-3 rate</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[14px] border border-white/[0.07] bg-[radial-gradient(120%_120%_at_100%_0%,rgb(79_209_165/0.10),transparent_55%),linear-gradient(180deg,rgb(255_255_255/0.025),rgb(255_255_255/0.01))]">
            {/* grid */}
            {[25, 50, 75].map((t) => (
              <span key={`h${t}`} aria-hidden className={`absolute inset-x-0 h-px ${t === 50 ? "bg-white/[0.14]" : "bg-white/[0.05]"}`} style={{ top: `${100 - t}%` }} />
            ))}
            {[25, 50, 75].map((t) => (
              <span key={`v${t}`} aria-hidden className={`absolute inset-y-0 w-px ${t === 50 ? "bg-white/[0.14]" : "bg-white/[0.05]"}`} style={{ left: `${t}%` }} />
            ))}

            {/* quadrant labels */}
            <QLabel q="Niche" className="left-3 top-3" />
            <QLabel q="Leader" className="right-3 top-3" />
            <QLabel q="Invisible" className="bottom-3 left-3" />
            <QLabel q="Seen, not chosen" className="bottom-3 right-3" />

            {/* markers */}
            {plotted.map((p, i) => {
              const left = Math.min(96, Math.max(4, (p.coverage / xMax) * 100));
              const top = Math.min(94, Math.max(6, 100 - p.prominence));
              const on = active === p.name;
              return (
                <button
                  key={p.name}
                  type="button"
                  onMouseEnter={() => setActive(p.name)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(p.name)}
                  onBlur={() => setActive(null)}
                  aria-label={`${p.name}: visibility rate ${pct(p.coverage)}, top-3 rate ${pct(p.prominence)}, ${quadrantOf(p.coverage, p.prominence, xMid)}`}
                  className={`rr-pop absolute z-[1] -translate-x-1/2 -translate-y-1/2 cursor-default rounded-full p-1 outline-none transition-transform duration-150 hover:z-10 hover:scale-110 focus-visible:z-10 focus-visible:scale-110 focus-visible:ring-2 focus-visible:ring-accent ${
                    p.isYou
                      ? "bg-accent/25 shadow-[0_0_0_2px_rgb(255_255_255/0.9),0_0_24px_4px_rgb(255_255_255/0.35)]"
                      : "bg-surface-raised shadow-[0_0_0_1.5px_rgb(255_255_255/0.22),0_6px_16px_-4px_rgb(0_0_0/0.6)]"
                  }`}
                  style={{ left: `${left}%`, top: `${top}%`, ["--d" as string]: `${300 + i * 60}ms` }}
                >
                  <BrandLogo name={p.name} domain={p.domain} size={p.isYou ? 22 : 18} you={p.isYou} className="rounded-full" />
                  {(on || p.isYou) && (
                    <span
                      className={`pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-[550] ${
                        p.isYou ? "bg-spot text-spot-ink" : "border border-white/[0.1] bg-surface-raised text-ink"
                      }`}
                    >
                      {p.isYou ? "You" : p.name}
                      {on && <span className="font-[500] opacity-80"> · {pct(p.coverage)} · {pct(p.prominence)}</span>}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-ink-muted">
            <span className="numeric">0%</span>
            <span>Visibility rate</span>
            <span className="numeric">{xMax}%</span>
          </div>
          {absent.length > 0 && (
            <p className="mt-2 text-[12px] text-ink-muted">
              Not plotted, never named in this range: {absent.map((p) => (p.isYou ? `${p.name} (you)` : p.name)).join(", ")}.
            </p>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="relative min-w-0 overflow-x-auto">
        <table className="w-full min-w-[22rem] text-left">
          <caption className="sr-only">Visibility map</caption>
          <thead>
            <tr className="text-[12px] text-ink-muted">
              <th scope="col" className="pb-2.5 font-[500]">Brand</th>
              <th scope="col" className="pb-2.5 font-[500]">Status</th>
              <th scope="col" className="pb-2.5 text-right font-[500]">Visibility</th>
              <th scope="col" className="pb-2.5 text-right font-[500]">Top-3 rate</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const q = quadrantOf(p.coverage, p.prominence, xMid);
              return (
                <tr
                  key={p.name}
                  onMouseEnter={() => setActive(p.name)}
                  onMouseLeave={() => setActive(null)}
                  className={`border-t border-white/[0.06] transition-colors duration-150 ${active === p.name ? "bg-white/[0.03]" : ""}`}
                >
                  <th scope="row" className="py-2.5 pr-3 font-normal">
                    <span className="flex min-w-0 items-center gap-2">
                      <BrandLogo name={p.name} domain={p.domain} size={18} you={p.isYou} />
                      <span className={`truncate text-body-13 ${p.isYou ? "font-[550] text-spot" : "font-[500] text-ink"}`}>{p.name}</span>
                    </span>
                  </th>
                  <td className="py-2.5 pr-3">
                    <span title={Q_STYLE[q].note} className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-[550] ${Q_STYLE[q].tone}`}>
                      {q}
                    </span>
                  </td>
                  <td className="numeric py-2.5 text-right text-body-13 text-ink">{pct(p.coverage)}</td>
                  <td className="numeric py-2.5 text-right text-body-13 text-ink-secondary">{pct(p.prominence)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <ul className="mt-4 grid grid-cols-1 gap-1.5 text-[12px] text-ink-muted sm:grid-cols-2">
          {(Object.keys(Q_STYLE) as Quadrant[]).map((q) => (
            <li key={q}>
              <span className="font-[550] text-ink-secondary">{q}:</span> {Q_STYLE[q].note}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function QLabel({ q, className }: { q: Quadrant; className: string }) {
  return (
    <span aria-hidden className={`absolute rounded-full border px-2 py-0.5 text-[11px] font-[550] ${Q_STYLE[q].tone} ${className}`}>
      {q}
    </span>
  );
}
