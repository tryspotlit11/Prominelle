"use client";

import { useId, useMemo, useState, type PointerEvent } from "react";
import BrandLogo from "../BrandLogo";
import { useWidth } from "./useWidth";
import { niceCount, niceMax, pct, shortDate } from "../format";
import { FOCUS } from "@/components/app/features/ui";

/* Brand coverage over time — Otterly's headline chart.

   One line per brand (you first, in the accent slot), a crosshair tooltip
   that lists every brand at that scan, a legend that doubles as a toggle,
   and a table view for anyone who can't or won't read a chart. */

export interface TrendSeries {
  name: string;
  domain: string | null;
  isYou: boolean;
  color: string;
  values: number[];
}

const H = 260;
const PAD = { top: 18, right: 18, bottom: 30, left: 44 };
const SURFACE = "#121212";

export default function TrendChart({
  dates: rawDates,
  series: rawSeries,
  unit = "Visibility rate",
  markers = [],
  counts = false,
}: {
  dates: string[];
  series: TrendSeries[];
  unit?: string;
  /** Plain numbers (visits, clicks) by day instead of percentages by scan. */
  counts?: boolean;
  /** Moves started on these dates (Peec's timeline markers): a dashed line each. */
  markers?: { date: string; label: string }[];
}) {
  /* One scan is still a graph, never bars: the line is drawn flat across
     the chart at that value, with the point at the end. The founder asked
     for a real graph on every report, from the very first scan. */
  const flat = rawDates.length === 1;
  const dates = flat ? [rawDates[0], rawDates[0]] : rawDates;
  const series = flat ? rawSeries.map((s) => ({ ...s, values: [s.values[0] ?? 0, s.values[0] ?? 0] })) : rawSeries;

  const [ref, width] = useWidth<HTMLDivElement>();
  const [mode, setMode] = useState<"top" | "me">("top");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [hover, setHover] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const gradId = useId().replace(/:/g, "");

  const pool = mode === "me" ? series.filter((s) => s.isYou) : series;
  const visible = pool.filter((s) => !hidden.has(s.name));

  const top = Math.max(0, ...visible.flatMap((s) => s.values));
  const yMax = counts ? niceCount(top) : niceMax(Math.max(10, top));
  const show = (v: number) => (counts ? v.toLocaleString("en-US") : pct(v));
  const per = counts ? "by day" : "by scan";
  const innerW = Math.max(120, width - PAD.left - PAD.right);
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) =>
    PAD.left + (dates.length <= 1 ? innerW / 2 : (i / (dates.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - (v / yMax) * innerH;

  const ticks = useMemo(() => [0, 0.25, 0.5, 0.75, 1].map((t) => t * yMax), [yMax]);
  /* At most ~6 date labels, always the first and last, and never the same
     day twice (two scans on one day share a label). */
  const labelEvery = Math.max(1, Math.ceil(dates.length / 6));
  const labelAt = new Set<number>();
  let lastLabel = "";
  dates.forEach((d, i) => {
    if (flat && i === 0) return;
    const want = i % labelEvery === 0 || i === dates.length - 1;
    const text = shortDate(d);
    if (want && text !== lastLabel) {
      labelAt.add(i);
      lastLabel = text;
    }
  });
  const sameDay = new Set(dates.map(shortDate)).size < dates.length;
  const tipDate = (iso: string) =>
    sameDay
      ? new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
      : shortDate(iso);

  function onMove(e: PointerEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    if (dates.length <= 1) return setHover(0);
    const i = Math.round((px / box.width) * (dates.length - 1));
    setHover(Math.max(0, Math.min(dates.length - 1, i)));
  }

  const toggle = (name: string) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  const tipRows =
    hover === null
      ? []
      : [...visible].sort((a, b) => (b.values[hover] ?? 0) - (a.values[hover] ?? 0));
  const tipLeft = hover === null ? 0 : Math.min(Math.max(x(hover) + 14, 8), width - 232);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6">
        {/* "Just you" only means something when one line is yours. */}
        {series.some((s) => s.isYou) && series.length > 1 ? (
        <div role="group" aria-label="Brands shown" className="inline-flex rounded-[10px] border border-white/[0.08] bg-white/[0.02] p-0.5">
          {(
            [
              ["top", "You + top 5"],
              ["me", "Just you"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => setMode(id)}
              className={`inline-flex min-h-8 cursor-pointer items-center rounded-[8px] px-2.5 text-[12px] font-[500] transition-colors duration-150 ${
                mode === id ? "bg-white/[0.08] text-ink" : "text-ink-muted hover:text-ink"
              } ${FOCUS}`}
            >
              {label}
            </button>
          ))}
        </div>
        ) : (
          <span />
        )}
        <button
          type="button"
          aria-pressed={asTable}
          onClick={() => setAsTable((v) => !v)}
          className={`inline-flex min-h-8 cursor-pointer items-center rounded-[8px] px-2.5 text-[12px] font-[500] text-ink-muted transition-colors duration-150 hover:text-ink ${FOCUS}`}
        >
          {asTable ? "Show chart" : "Show as table"}
        </button>
      </div>

      {asTable ? (
        <div className="relative overflow-x-auto px-5 sm:px-6">
          <table className="w-full min-w-[28rem] text-left text-body-13">
            <caption className="sr-only">{unit} {per}</caption>
            <thead>
              <tr className="text-ink-muted">
                <th scope="col" className="py-2 pr-4 font-[500]">{counts ? "Name" : "Brand"}</th>
                {rawDates.map((d, i) => (
                  <th key={i} scope="col" className="py-2 pr-4 text-right font-[500]">
                    {shortDate(d)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pool.map((s) => (
                <tr key={s.name} className="border-t border-white/[0.06]">
                  <th scope="row" className="py-2 pr-4 font-[500] text-ink">
                    {s.name}
                    {s.isYou && " (you)"}
                  </th>
                  {(flat ? s.values.slice(0, 1) : s.values).map((v, i) => (
                    <td key={i} className="numeric py-2 pr-4 text-right text-ink-secondary">
                      {show(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div ref={ref} className="relative">
          <svg
            width={width}
            height={H}
            role="img"
            aria-label={`${unit} ${per} for ${visible.map((s) => s.name).join(", ")}. Use "Show as table" for the values.`}
            className="block"
          >
            <defs>
              <linearGradient id={`g-${gradId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d6e3ff" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#d6e3ff" stopOpacity="0" />
              </linearGradient>
            </defs>

            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={PAD.left}
                  x2={PAD.left + innerW}
                  y1={y(t)}
                  y2={y(t)}
                  stroke={t === 0 ? "rgb(255 255 255 / 0.16)" : "rgb(255 255 255 / 0.06)"}
                />
                <text x={PAD.left - 10} y={y(t) + 4} textAnchor="end" className="numeric fill-ink-muted text-[11px]">
                  {counts ? t.toLocaleString("en-US") : `${Math.round(t)}%`}
                </text>
              </g>
            ))}

            {/* Move markers: when a move started, between the scans around it. */}
            {!flat &&
              markers.map((m, i) => {
                const t0 = Date.parse(dates[0]);
                const t1 = Date.parse(dates[dates.length - 1]);
                const t = Date.parse(m.date);
                if (!(t1 > t0) || t < t0 || t > t1) return null;
                const mx = PAD.left + ((t - t0) / (t1 - t0)) * innerW;
                return (
                  <g key={`mk-${i}`} className="rr-fade">
                    <title>{`${shortDate(m.date)}: ${m.label}`}</title>
                    <line x1={mx} x2={mx} y1={PAD.top} y2={PAD.top + innerH} stroke="rgb(255 255 255 / 0.35)" strokeDasharray="3 4" />
                    <circle cx={mx} cy={PAD.top} r={3} fill="rgb(255 255 255 / 0.7)" />
                  </g>
                );
              })}

            {dates.map((d, i) =>
              labelAt.has(i) ? (
                <text
                  key={i}
                  x={x(i)}
                  y={H - 8}
                  textAnchor={i === 0 ? "start" : i === dates.length - 1 ? "end" : "middle"}
                  className="fill-ink-muted text-[11px]"
                >
                  {shortDate(d)}
                </text>
              ) : null,
            )}

            {/* Your area, drawn under the lines. */}
            {
              visible
                .filter((s) => s.isYou)
                .map((s) => (
                  <path
                    key={`area-${s.name}`}
                    className="rr-fade [--d:500ms]"
                    d={`M${x(0)},${y(0)} ${s.values.map((v, i) => `L${x(i)},${y(v)}`).join(" ")} L${x(s.values.length - 1)},${y(0)} Z`}
                    fill={`url(#g-${gradId})`}
                  />
                ))}

            {
              [...visible].reverse().map((s, k) => (
                <path
                  key={s.name}
                  d={s.values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ")}
                  pathLength={1}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.isYou ? 2.5 : 2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="rr-draw"
                  style={{ ["--d" as string]: `${120 + k * 70}ms` }}
                />
              ))}

            {hover !== null && (
              <line
                x1={x(hover)}
                x2={x(hover)}
                y1={PAD.top}
                y2={PAD.top + innerH}
                stroke="rgb(255 255 255 / 0.22)"
              />
            )}

            {visible.map((s) =>
              s.values.map((v, i) => {
                const on = hover === i || i === s.values.length - 1;
                if (!on) return null;
                return (
                  <circle
                    key={`${s.name}-${i}`}
                    cx={x(i)}
                    cy={y(v)}
                    r={s.isYou ? 5 : 4}
                    fill={s.color}
                    stroke={SURFACE}
                    strokeWidth={2}
                    className={hover === null ? "rr-pop" : undefined}
                    style={{ ["--d" as string]: "900ms" }}
                  />
                );
              }),
            )}

            <rect
              x={PAD.left}
              y={PAD.top}
              width={innerW}
              height={innerH}
              fill="transparent"
              onPointerMove={onMove}
              onPointerLeave={() => setHover(null)}
            />
          </svg>

          {hover !== null && tipRows.length > 0 && (
            <div
              role="presentation"
              className="pointer-events-none absolute top-3 z-10 w-[220px] rounded-[12px] border border-white/[0.1] bg-surface-raised/95 p-3 shadow-float backdrop-blur"
              style={{ left: tipLeft }}
            >
              <p className="mb-2 text-[12px] font-[550] text-ink">{tipDate(dates[hover])}</p>
              <ul className="flex flex-col gap-1.5">
                {tipRows.map((s) => (
                  <li key={s.name} className="flex items-center gap-2 text-[12px]">
                    <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.color }} />
                    <BrandLogo name={s.name} domain={s.domain} size={14} you={s.isYou} />
                    <span className={`min-w-0 flex-1 truncate ${s.isYou ? "font-[550] text-ink" : "text-ink-secondary"}`}>
                      {s.name}
                    </span>
                    <span className="numeric text-ink">{show(s.values[hover] ?? 0)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Legend — also the series toggle. */}
      <ul className="flex flex-wrap gap-x-4 gap-y-2 border-t border-white/[0.06] px-5 py-3.5 sm:px-6" aria-label="Legend">
        {pool.map((s) => {
          const off = hidden.has(s.name);
          return (
            <li key={s.name}>
              <button
                type="button"
                aria-pressed={!off}
                onClick={() => toggle(s.name)}
                className={`inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-md text-[12px] transition-opacity duration-150 ${
                  off ? "opacity-40" : ""
                } ${FOCUS}`}
              >
                <span aria-hidden className="h-[3px] w-4 rounded-full" style={{ background: s.color }} />
                <BrandLogo name={s.name} domain={s.domain} size={16} you={s.isYou} />
                <span className={s.isYou ? "font-[550] text-ink" : "text-ink-secondary"}>
                  {s.name}
                  {s.isYou && <span className="text-ink-muted"> (you)</span>}
                </span>
                <span className="sr-only">{off ? "hidden, show" : "shown, hide"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
