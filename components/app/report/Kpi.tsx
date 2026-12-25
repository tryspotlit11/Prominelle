import type { ReactNode } from "react";
import CountUp from "@/components/motion/CountUp";
import Hint from "@/components/app/features/Hint";
import { ArrowDownIcon, ArrowUpIcon } from "@/components/app/features/icons";
import { CARD } from "./Card";
import Tilt from "./Tilt";

/* A headline number (stat tile): label + help, the value counting up once,
   the change since the previous scan, and a sparkline of the same number
   across scans. Direction is words + arrow; colour only reinforces. */
export default function Kpi({
  label,
  hint,
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  unit,
  change,
  changeUnit = "pts",
  changeNote = "latest scan vs the one before",
  lowerIsBetter = false,
  spark,
  foot,
}: {
  label: string;
  hint: string;
  value: number | null;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  unit?: string;
  /** Change since the previous scan; null = nothing to compare, undefined = no change row. */
  change?: number | null;
  changeUnit?: string;
  /** What the change compares. */
  changeNote?: string;
  lowerIsBetter?: boolean;
  spark?: number[];
  foot?: ReactNode;
}) {
  /* Judge the change as shown: −0.3 pts at 0 decimals is "no change", not "−0 (worse)". */
  if (typeof change === "number" && Number(Math.abs(change).toFixed(decimals)) === 0) change = 0;
  const moved = typeof change === "number" && change !== 0;
  const good = moved && (lowerIsBetter ? change! < 0 : change! > 0);
  const bad = moved && !good;

  return (
    <div className="rr-card-in h-full">
    <Tilt className={`${CARD} flex h-full flex-col gap-3 p-5`}>
      <div className="flex items-center gap-1.5 text-body-13 text-ink-muted">
        <span>{label}</span>
        <Hint label={`About ${label.toLowerCase()}`} text={hint} />
      </div>

      <div className="flex items-end justify-between gap-3">
        <p className="flex items-baseline gap-1.5">
          {value === null ? (
            <span className="text-[28px] leading-none font-[550] tracking-[-0.025em] text-ink-muted">—</span>
          ) : (
            <span className="text-[28px] leading-none font-[550] tracking-[-0.025em] text-ink">
              {prefix}
              {/* A place (#4.4, #61) doesn't count up: watching #0 climb to #61
                  reads as getting worse. Amounts and rates do. */}
              {prefix === "#" ? (
                <span className="numeric">
                  {value.toFixed(decimals)}
                  {suffix}
                </span>
              ) : (
                <CountUp target={value} decimals={decimals} suffix={suffix} />
              )}
            </span>
          )}
          {unit && <span className="text-body-13 text-ink-muted">{unit}</span>}
        </p>
        {spark && spark.length > 0 && <Sparkline values={spark} />}
      </div>

      {change !== undefined && (
      <div className="flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
        {change === null ? (
          <span className="text-ink-muted">No earlier scan to compare</span>
        ) : change === 0 ? (
          <span className="text-ink-muted">No change since the last scan</span>
        ) : (
          <span
            className={`numeric inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-[550] ${
              good ? "bg-[#4fd1a5]/[0.1] text-[#4fd1a5]" : bad ? "bg-danger/[0.1] text-danger" : ""
            }`}
          >
            {change > 0 ? <ArrowUpIcon size={11} /> : <ArrowDownIcon size={11} />}
            {change > 0 ? "+" : "−"}
            {Math.abs(change).toFixed(decimals)} {changeUnit}
            <span className="sr-only">{good ? "(better)" : "(worse)"} since the last scan</span>
          </span>
        )}
        {change !== null && change !== 0 && <span className="text-ink-muted">{changeNote}</span>}
      </div>
      )}

      {foot && <div className="border-t border-white/[0.06] pt-3 text-[12px] text-ink-muted">{foot}</div>}
    </Tilt>
    </div>
  );
}

function Sparkline({ values: raw }: { values: number[] }) {
  /* One scan still draws a line (flat, point at the end), never nothing. */
  const values = raw.length === 1 ? [raw[0], raw[0]] : raw;
  const w = 84;
  const h = 30;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (w - 4) + 2, h - 3 - ((v - min) / span) * (h - 6)]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg width={w} height={h} aria-hidden="true" className="shrink-0 overflow-visible">
      <path d={d} fill="none" stroke="#fafafa" strokeOpacity={0.88} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="rr-draw" />
      <circle cx={lx} cy={ly} r={3} fill="#ecd08c" stroke="#121212" strokeWidth={2} className="rr-pop" />
    </svg>
  );
}
