import Reveal from "@/components/motion/Reveal";
import Shot from "@/components/site/Shot";
import { FACTS } from "@/lib/site-data";

/* "Is it hard to set up?" answered with the real screen. */
const STEPS: [string, string][] = [
  ["Enter your website", "No code and nothing to install."],
  ["Check what we found", "We read your site and fill in your brand, competitors and questions. Change anything."],
  ["Get your first report", `It takes ${FACTS.scanTime}. You see your rank, your rivals and what to fix first.`],
];

export default function EasySetup() {
  return (
    <section aria-labelledby="setup-title" className="px-4 sm:px-6">
      <div className="rails border-t border-white/[0.06] px-5 py-24 sm:px-10 sm:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-20">
          <Reveal>
            <p className="eyebrow">Easy to start</p>
            <h2 id="setup-title" className="head-fade mt-3 max-w-[14ch] pb-1 text-display-48">Ready in three steps</h2>
            <ol className="mt-10">
              {STEPS.map(([t, x], k) => (
                <li key={t} className="flex gap-5 border-t border-white/[0.08] py-6">
                  <span className="numeric flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.12] text-body-13 text-ink">{k + 1}</span>
                  <div>
                    <h3 className="text-title-20 text-ink">{t}</h3>
                    <p className="mt-1 max-w-[44ch] text-body-15 text-ink-secondary">{x}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-body-13 text-ink-muted">{FACTS.priceDetail}.</p>
          </Reveal>
          <Reveal>
            <Shot name="setup" sizes="(min-width: 1024px) 520px, 100vw" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
