"use client";

import { useState } from "react";
import BrandLogo from "../BrandLogo";
import { pct } from "../format";
import { FOCUS } from "@/components/app/features/ui";
import { rankBy, type BrandStat } from "@/lib/report-metrics";

/* The AI Radar — Prominelle's signature view.

   The centre of the scope is the AI answer itself. Every brand is a blip:
   the more often AI names it, the closer it sits to the centre; the bigger
   the blip, the bigger its share of the conversation. One beam sweep on
   load lights each blip as it passes, then the scope holds still.

   Angles follow the golden angle so neighbours in the ranking land far
   apart and never stack. Everything is also in "Show as table". */

const SWEEP_S = 2.4;
const GOLDEN = 137.508;
const MAX_BLIPS = 10;
const round = (v: number) => Math.round(v * 100) / 100;

/* Visibility → distance from the centre, as a fraction of the radius:
   100% sits just outside the core, 0% on the outer ring. */
/* The core (the AI answer) has a radius of 0.17; a blip is ~0.1 wide, so the
   innermost ring starts at 0.36 and a 100% brand never covers the core. */
const CORE = 0.36;
const EDGE = 0.9;
const dist = (coverage: number) => CORE + (1 - Math.max(0, Math.min(100, coverage)) / 100) * (EDGE - CORE);

const RINGS = [75, 50, 25];

export default function AiRadar({ brands, answers }: { brands: BrandStat[]; answers: number }) {
  const [asTable, setAsTable] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const order = rankBy(brands, "coverage");
  const you = order.find((b) => b.isYou)!;
  const shown = order.slice(0, MAX_BLIPS);
  if (!shown.includes(you)) shown.push(you);
  const maxShare = Math.max(1, ...shown.map((b) => b.share));
  const closer = order.slice(0, order.indexOf(you));

  const blips = shown.map((b, i) => {
    const angle = (i * GOLDEN + 24) % 360;
    const f = dist(b.coverage);
    const rad = (angle * Math.PI) / 180;
    return {
      b,
      angle,
      x: round(50 + Math.sin(rad) * f * 50),
      y: round(50 - Math.cos(rad) * f * 50),
      size: Math.round(22 + (b.share / maxShare) * 16),
    };
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 px-5 sm:px-6">
        <p className="text-body-13 text-ink-secondary">
          {closer.length === 0 ? (
            <>You sit closest to the centre: AI names you more than any other brand.</>
          ) : (
            <>
              {closer.length === 1 ? "One brand sits" : `${closer.length} brands sit`} closer to the centre than you:{" "}
              <span className="text-ink">{closer.slice(0, 2).map((b) => b.name).join(", ")}</span>
              {closer.length > 2 && ` +${closer.length - 2}`}.
            </>
          )}
        </p>
        <button
          type="button"
          aria-pressed={asTable}
          onClick={() => setAsTable((v) => !v)}
          className={`inline-flex min-h-8 shrink-0 cursor-pointer items-center rounded-[8px] px-2.5 text-[12px] font-[500] text-ink-muted transition-colors duration-150 hover:text-ink ${FOCUS}`}
        >
          {asTable ? "Show radar" : "Show as table"}
        </button>
      </div>

      {asTable ? (
        <div className="relative overflow-x-auto px-5 pb-5 sm:px-6">
          <table className="w-full min-w-[22rem] text-left text-body-13">
            <caption className="sr-only">Brands by visibility rate and share of voice</caption>
            <thead>
              <tr className="text-[12px] text-ink-muted">
                <th scope="col" className="py-2 pr-3 font-[500]">Brand</th>
                <th scope="col" className="py-2 pr-3 text-right font-[500]">Visibility rate</th>
                <th scope="col" className="py-2 pr-3 text-right font-[500]">Share of voice</th>
                <th scope="col" className="py-2 text-right font-[500]">Named in</th>
              </tr>
            </thead>
            <tbody>
              {shown.map(({ name, isYou, coverage, share, mentions }) => (
                <tr key={name} className="border-t border-white/[0.06]">
                  <th scope="row" className={`py-2 pr-3 font-[500] ${isYou ? "text-spot" : "text-ink"}`}>
                    {name}
                    {isYou && " (you)"}
                  </th>
                  <td className="numeric py-2 pr-3 text-right text-ink-secondary">{pct(coverage)}</td>
                  <td className="numeric py-2 pr-3 text-right text-ink-secondary">{pct(share)}</td>
                  <td className="numeric py-2 text-right text-ink-secondary">
                    {mentions} of {answers}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-5 pb-5 sm:px-6">
          <div
            role="img"
            aria-label={`AI Radar. Closer to the centre means AI names the brand more often. ${shown
              .map((b) => `${b.name}${b.isYou ? " (you)" : ""} ${Math.round(b.coverage)}%`)
              .join(", ")}.`}
            className="relative mx-auto aspect-square w-full max-w-[380px]"
          >
            {/* lit disc + rings */}
            <div className="absolute inset-[4%] rounded-full bg-[radial-gradient(circle,rgb(214_227_255/0.09),rgb(214_227_255/0.025)_55%,transparent_72%)]" />
            <div className="absolute inset-[4%] rounded-full border border-white/[0.09]" />
            {RINGS.map((v) => {
              const inset = round(50 - dist(v) * 50);
              return (
                <div key={v} className="absolute rounded-full border border-dashed border-white/[0.07]" style={{ inset: `${inset}%` }}>
                  <span className="numeric absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#141414] px-1.5 text-[10px] text-ink-faint">
                    {v}%
                  </span>
                </div>
              );
            })}
            <div className="absolute inset-y-[4%] left-1/2 w-px -translate-x-1/2 bg-white/[0.04]" />
            <div className="absolute inset-x-[4%] top-1/2 h-px -translate-y-1/2 bg-white/[0.04]" />

            {/* one beam sweep */}
            <div aria-hidden className="rr-scan absolute inset-[4%] rounded-full" style={{ ["--sweep" as string]: `${SWEEP_S}s` }} />

            {/* centre: the AI answer */}
            <div className="absolute left-1/2 top-1/2 flex h-[17%] w-[17%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-accent/40 bg-[#111111] text-center shadow-[0_0_50px_-8px_rgb(255_255_255/0.55)]">
              <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden className="text-accent">
                <path d="m12 3.5 1.7 5.1 5.3 1.9-5.3 1.9-1.7 5.1-1.7-5.1L5 10.5l5.3-1.9Z" />
              </svg>
              <span className="mt-0.5 text-[9px] font-[600] tracking-wide text-ink-secondary uppercase">AI answer</span>
            </div>

            {/* brands */}
            {blips.map(({ b, angle, x, y, size }) => {
              const on = active === b.name;
              return (
                <button
                  key={b.name}
                  type="button"
                  onMouseEnter={() => setActive(b.name)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(b.name)}
                  onBlur={() => setActive(null)}
                  aria-label={`${b.name}${b.isYou ? " (you)" : ""}: named in ${b.mentions} of ${answers} answers, ${Math.round(b.coverage)}% visibility, ${Math.round(b.share)}% share of voice`}
                  className={`rr-blip absolute flex -translate-x-1/2 -translate-y-1/2 cursor-default flex-col items-center rounded-full ${FOCUS} ${on || b.isYou ? "z-20" : "z-10"}`}
                  style={{ left: `${x}%`, top: `${y}%`, ["--d" as string]: `${round((angle / 360) * SWEEP_S)}s` }}
                >
                  <span
                    className={`flex items-center justify-center rounded-full transition-transform duration-200 ${on ? "scale-110" : ""} ${
                      b.isYou
                        ? "bg-[#111111] p-1 ring-2 ring-accent shadow-[0_0_24px_-2px_rgb(255_255_255/0.75)]"
                        : "bg-[#111111] p-1 ring-1 ring-white/[0.14]"
                    }`}
                  >
                    <BrandLogo name={b.name} domain={b.domain} size={size - 8} you={b.isYou} className="rounded-full" />
                  </span>
                  <span
                    className={`mt-1 max-w-[6.5rem] truncate rounded-full px-1.5 text-[10px] leading-4 font-[550] ${
                      b.isYou ? "bg-spot/20 text-spot" : "bg-[#111111]/80 text-ink-secondary"
                    }`}
                  >
                    {b.isYou ? "You" : b.name}
                  </span>
                  {on && (
                    <span role="tooltip" className="pointer-events-none absolute bottom-full mb-2 w-48 rounded-[12px] border border-white/[0.1] bg-[#181818] px-3 py-2.5 text-left shadow-float">
                      <span className="block truncate text-body-13 font-[550] text-ink">{b.name}</span>
                      <span className="numeric mt-1 block text-[12px] text-ink-secondary">
                        Named in {b.mentions} of {answers} answers
                      </span>
                      <span className="numeric mt-0.5 block text-[12px] text-ink-muted">
                        {pct(b.coverage)} visibility · {pct(b.share)} share
                        {b.avgPosition !== null && <> · avg #{b.avgPosition.toFixed(1)}</>}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="h-2 w-2 rounded-full bg-accent" />
              Closer to the centre = named more often
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="inline-flex items-end gap-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
              </span>
              Bigger = more share of voice
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
