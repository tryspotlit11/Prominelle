import type { CSSProperties } from "react";
import Reveal from "@/components/motion/Reveal";
import ScanForm from "@/components/sections/ScanForm";
import HeroGlobe from "@/components/home/HeroGlobe";
import Favicon from "@/components/home/Favicon";
import InView from "@/components/site/InView";
import { SampleTag } from "@/components/site/Section";
import { DEMO_SCAN } from "@/lib/demo-data";

/* Bookend: the domain box on the left, and on the right what the report
   looks like, from the same real scan as every other picture on the site.
   The planet the page opened on rises behind it. */
const NEXT: [string, string, string][] = [
  ["jotform.com", "Write an honest “Tally vs Jotform” page", "45 min"],
  ["jotform.com", "Write “Jotform alternatives” with Tally in it", "45 min"],
  ["heyflow.com", "Get listed on heyflow.com", "15 min"],
];

function FirstReport() {
  const [rival, rivalRate] = Object.entries(DEMO_SCAN.competitorScores)[0];
  const i = (n: number) => ({ "--i": n }) as CSSProperties;
  return (
    <InView className="w-full">
      <div className="window p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-2 text-body-13 text-ink-secondary">
            <Favicon domain={DEMO_SCAN.domain} size={18} />
            <span className="truncate">{DEMO_SCAN.domain}</span>
          </span>
          <SampleTag />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="fx-rise" style={i(0)}>
            <p className="text-body-13 text-ink-muted">Named in</p>
            <p className="mt-1 flex items-baseline gap-1.5">
              <span className="numeric text-display-64 leading-none text-ink">{DEMO_SCAN.score}%</span>
            </p>
            <p className="mt-1.5 text-body-13 text-ink-muted">of ChatGPT answers</p>
          </div>
          <div className="fx-rise text-right" style={i(1)}>
            <p className="text-body-13 text-ink-muted">Place</p>
            <p className="mt-1 flex items-baseline justify-end gap-1.5">
              <span className="numeric text-display-64 leading-none text-ink">#{DEMO_SCAN.rank}</span>
            </p>
            <p className="mt-1.5 text-body-13 text-ink-muted">of {DEMO_SCAN.totalInCategory} brands</p>
          </div>
        </div>

        {/* score bar: you in gold, the closest rival as a mark on it */}
        <div className="relative mt-5 h-1.5 rounded-full bg-white/[0.06]">
          <span className="fx-grow-x block h-full rounded-full bg-spot" style={{ width: `${DEMO_SCAN.score}%`, ...i(2) }} />
          <span aria-hidden className="absolute -top-1 h-3.5 w-0.5 rounded bg-white" style={{ left: `${rivalRate}%` }} />
        </div>
        <p className="mt-2.5 text-body-13 text-ink-muted">
          {rival} is {DEMO_SCAN.score - rivalRate} points behind.
        </p>

        <p className="mt-6 text-body-13 font-[500] text-ink">Do this next</p>
        <ol className="mt-2.5 space-y-1.5">
          {NEXT.map(([d, t, min], k) => (
            <li
              key={t}
              className="fx-rise flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
              style={i(k + 3)}
            >
              <Favicon domain={d} size={18} />
              <span className="min-w-0 flex-1 text-body-13 text-ink">{t}</span>
              <span className="numeric shrink-0 text-[12px] text-ink-muted">{min}</span>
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
          <h2 className="head-fade text-display-64">Does AI recommend your business?</h2>
          <p className="mx-auto mt-5 max-w-[40ch] text-body-17 text-ink-secondary lg:mx-0">
            Find out in a few minutes. Free, no card. See who it names, what it reads and what to do next.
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
