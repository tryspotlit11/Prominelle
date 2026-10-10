import type { CSSProperties } from "react";
import InView from "@/components/site/InView";
import { Window } from "@/components/site/fragments";
import Favicon from "@/components/home/Favicon";
import { DEMO_SCAN } from "@/lib/demo-data";

/* The free plan, shown rather than listed: a small coded copy of the
   dashboard a free account gets (overview KPIs, the weekly trend, the next
   fix). Built from the labelled fictional dataset (lib/demo-data.ts), like
   every other fragment on the site. Plays once on view. */

const i = (n: number) => ({ "--i": n }) as CSSProperties;

const unbranded = DEMO_SCAN.questions.slice(0, 3);
const namedIn = unbranded.filter((q) => q.mentioned).length;
const trend = [31, 34, 33, 38, 41, 44, 46, 48];

export default function WorkspaceFragment({ className = "" }: { className?: string }) {
  const W = 300;
  const H = 70;
  const x = (k: number) => 4 + (k * (W - 8)) / (trend.length - 1);
  const y = (v: number) => H - 6 - ((v - 25) / 30) * (H - 14);
  const line = trend.map((v, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${x(trend.length - 1)},${H} L${x(0)},${H} Z`;
  const fix = DEMO_SCAN.gaps[0];

  const kpis = [
    { k: "Visibility", v: String(DEMO_SCAN.score), d: "▲ 6" },
    { k: "Named in", v: `${namedIn} of ${unbranded.length}`, d: "questions" },
    { k: "Pages cited", v: String(DEMO_SCAN.sourceList.length), d: "all linked" },
  ];

  return (
    <InView className={`relative ${className}`}>
      <Window title="Overview">
        <dl className="grid grid-cols-3 gap-2">
          {kpis.map((t, k) => (
            <div key={t.k} className="fx-rise rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5" style={i(k)}>
              <dt className="text-[11px] text-ink-muted">{t.k}</dt>
              <dd className="mt-1 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-1.5">
                <span className="numeric whitespace-nowrap text-[16px] font-[550] leading-none text-ink sm:text-[17px]">{t.v}</span>
                <span className={`text-[11px] ${t.d.startsWith("▲") ? "text-[#7fd1a6]" : "text-ink-muted"}`}>{t.d}</span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="fx-rise mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3" style={i(3)}>
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-ink-secondary">Visibility over time</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2 py-0.5 font-[500] text-accent">
              <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
              Re-checked weekly
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label="Sample chart: visibility score rose from 31 to 48 over eight weekly re-checks">
            <defs>
              <linearGradient id="ws-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="rgb(214 227 255)" stopOpacity="0.12" />
                <stop offset="1" stopColor="rgb(214 227 255)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path className="fx-fade" d={area} fill="url(#ws-fill)" style={{ "--d": "500ms" } as CSSProperties} />
            <path className="fx-draw" d={line} fill="none" stroke="rgb(236 208 140)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ "--len": 420, "--d": "200ms" } as CSSProperties} />
          </svg>
        </div>

        <div className="fx-rise mt-3 flex items-center gap-3 rounded-xl border border-accent/30 bg-accent/[0.07] px-3 py-2.5" style={i(5)}>
          <span className="numeric flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-[12px] font-[550] text-accent-ink">1</span>
          <Favicon domain={fix.domain} size={18} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-body-13 font-[500] text-ink">Claim and complete your G2 profile</span>
            <span className="block text-[11px] text-ink-muted">Next fix · cited {fix.citationCount}× in your answers</span>
          </span>
        </div>
      </Window>

      <div
        className="fx-pop float-card absolute -bottom-5 -left-2 hidden w-[12.5rem] p-3 sm:block lg:-left-8"
        style={{ "--d": "650ms" } as CSSProperties}
      >
        <p className="text-[11px] font-[500] text-accent">Brand ranking</p>
        <p className="mt-1.5 flex items-baseline gap-1.5">
          <span className="numeric text-[18px] font-[550] leading-none text-ink">#{DEMO_SCAN.rank}</span>
          <span className="text-[12px] text-ink-muted">of {DEMO_SCAN.totalInCategory} brands</span>
        </p>
      </div>
    </InView>
  );
}
