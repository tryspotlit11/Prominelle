import type { CSSProperties } from "react";
import Reveal from "@/components/motion/Reveal";
import ScanForm from "@/components/sections/ScanForm";
import HeroGlobe from "@/components/home/HeroGlobe";
import Favicon from "@/components/home/Favicon";
import InView from "@/components/site/InView";
import { SampleTag } from "@/components/site/Section";
import { DEMO_SCAN } from "@/lib/demo-data";

/* Bookend. Trakkr's closing band sells the output, not the button: the
   domain box on the left, and on the right the report you get back in a few
   minutes (score, rank, your first three fixes), built from the same
   labelled sample as every other visual. The planet the page opened on
   rises behind it. */
const FIXES: [string, string][] = [
  ["g2.com", "Claim your G2 profile"],
  ["pcmag.com", "Pitch PCMag's best-of list"],
  ["zapier.com", "Get into Zapier's best-of list"],
];

function FirstReport() {
  const rows = [DEMO_SCAN.score, ...Object.values(DEMO_SCAN.competitorScores)].sort((a, b) => b - a);
  const rank = rows.indexOf(DEMO_SCAN.score) + 1;
  const i = (n: number) => ({ "--i": n }) as CSSProperties;
  return (
    <InView className="w-full">
      <div className="window p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-2 text-body-13 text-ink-secondary">
            <Favicon domain={DEMO_SCAN.domain} letter tone="accent" size={18} />
            <span className="truncate">{DEMO_SCAN.domain} · your first report</span>
          </span>
          <SampleTag />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="fx-rise" style={i(0)}>
            <p className="text-[12px] text-ink-muted">Visibility score</p>
            <p className="mt-1 flex items-baseline gap-1.5">
              <span className="numeric text-display-64 leading-none text-ink">{DEMO_SCAN.score}</span>
              <span className="text-body-13 text-ink-faint">/ 100</span>
            </p>
          </div>
          <div className="fx-rise text-right" style={i(1)}>
            <p className="text-[12px] text-ink-muted">Rank in {DEMO_SCAN.category}</p>
            <p className="mt-1 flex items-baseline justify-end gap-1.5">
              <span className="numeric text-display-64 leading-none text-ink">#{rank}</span>
              <span className="text-body-13 text-ink-faint">of {rows.length}</span>
            </p>
          </div>
        </div>

        {/* score bar: you in gold against the leader */}
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <span className="fx-grow-x block h-full rounded-full bg-spot" style={{ width: `${DEMO_SCAN.score}%`, ...i(2) }} />
        </div>
        <p className="mt-2 text-[12px] text-ink-muted">
          {rows[0] - DEMO_SCAN.score} points behind the leader. Here is how to close the gap.
        </p>

        <p className="mt-6 text-[12px] font-[500] text-ink-secondary">Your first three fixes</p>
        <ol className="mt-2.5 space-y-1.5">
          {FIXES.map(([d, t], k) => (
            <li
              key={d}
              className="fx-rise flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
              style={i(k + 3)}
            >
              <span className="numeric w-4 text-[12px] text-ink-faint">{k + 1}</span>
              <Favicon domain={d} size={18} />
              <span className="min-w-0 flex-1 truncate text-body-13 text-ink">{t}</span>
            </li>
          ))}
        </ol>
      </div>
    </InView>
  );
}

export default function ClosingCTA() {
  return (
    <section className="relative overflow-hidden px-5 pb-40 pt-24 sm:px-6 sm:pb-56 sm:pt-32">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px] sm:h-[480px]">
        <HeroGlobe horizon={300} scale={0.7} arcLift={30} className="fade-edges" />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16">
        <Reveal className="text-center lg:text-left">
          <h2 className="head-fade text-display-64">Is your SaaS on ChatGPT&apos;s shortlist?</h2>
          <p className="mx-auto mt-5 max-w-[40ch] text-body-17 text-ink-secondary lg:mx-0">
            Find out in a few minutes. Free, no card. You get the rivals it names, the pages it trusts and your
            first fixes, even if it never names you.
          </p>
          <div className="mx-auto mt-9 max-w-[480px] text-left lg:mx-0">
            <ScanForm inputId="domain-closing" align="start" />
          </div>
        </Reveal>

        <Reveal className="mx-auto w-full max-w-[460px] lg:mr-0">
          {/* solid backing so the planet never shows through the card */}
          <div className="rounded-[16px] bg-bg">
            <FirstReport />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
