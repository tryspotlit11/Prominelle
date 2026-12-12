import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { CTA } from "@/lib/site-data";
import { PRICING, getPlan } from "@/lib/plans";
import { MAX_PROMPTS } from "@/lib/scan-setup";

/* Price on the homepage (Trakkr: "Simple pricing. Every plan ships fixes.";
   RadarKit shows it too). Profound and Peec hide theirs behind a demo; a
   $19 product wins trust by saying the number. Two cards: the free scan
   and Pro. Buying happens on /pricing, where the founding spots are live. */
const PRO = getPlan("pro");
const F = PRICING.founding;

const FREE_ROWS = ["One full scan of your brand", "Who ChatGPT names, in order", "Every page it cited", "Your first fixes"];
const PRO_ROWS = [
  "Weekly tracking, automatic",
  `${PRO.brands} brands, ${MAX_PROMPTS} questions each`,
  "Competitors, sources and sentiment",
  "Ranked fixes and a content writer",
  "Before and after, dated",
];

function Tick() {
  return (
    <span className="mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-ink">
      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M20 6L9 17l-5-5" />
      </svg>
    </span>
  );
}

export default function HomePricing() {
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="px-4 sm:px-6">
      <div className="rails border-t border-white/[0.06] px-5 py-24 sm:px-10 sm:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Pricing</p>
          <h2 id="pricing-title" className="head-fade mt-3 text-display-64">
            Simple pricing.
          </h2>
          <p className="mx-auto mt-4 max-w-[40ch] text-body-17 text-ink-secondary">
            Start free. Track every week for ${F.monthly} a month.
          </p>
        </Reveal>

        <Reveal className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
          {/* free */}
          <article className="flex flex-col rounded-[22px] border border-white/[0.08] bg-white/[0.015] p-7 sm:p-8">
            <h3 className="text-title-20 text-ink">Free scan</h3>
            <p className="mt-1 text-body-13 text-ink-muted">See where you stand today</p>
            <p className="mt-6 flex items-end gap-2">
              <span className="numeric text-display-64 leading-none text-ink">$0</span>
              <span className="pb-1.5 text-body-15 text-ink-muted">no card</span>
            </p>
            <ul className="mt-7 space-y-3">
              {FREE_ROWS.map((r) => (
                <li key={r} className="flex gap-3 text-body-15 text-ink-secondary">
                  <Tick />
                  {r}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <Link
                href={CTA.primaryHref}
                className="btn-ghost inline-flex min-h-11 w-full items-center justify-center rounded-[10px] px-5 text-body-15 font-[500]"
              >
                {CTA.primary}
              </Link>
            </div>
          </article>

          {/* pro */}
          <article className="surface-premium relative flex flex-col overflow-hidden rounded-[22px] p-7 sm:p-8">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-10 top-0 h-px"
              style={{ background: "linear-gradient(90deg, transparent, rgb(214 227 255 / 0.6), transparent)" }}
            />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-title-20 text-ink">Pro</h3>
                <p className="mt-1 text-body-13 text-ink-muted">Get named, and stay named</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-spot/[0.12] px-2.5 py-0.5 text-[12px] font-[500] text-spot">
                <span className="h-1.5 w-1.5 rounded-full bg-spot" aria-hidden />
                Founding price
              </span>
            </div>
            <p className="mt-6 flex items-end gap-2.5">
              <span className="numeric text-display-64 leading-none text-ink">${F.monthly}</span>
              <span className="numeric pb-1 text-title-20 text-ink-muted line-through decoration-1">${PRICING.monthly}</span>
              <span className="pb-1.5 text-body-15 text-ink-muted">/ month</span>
            </p>
            <ul className="mt-7 space-y-3">
              {PRO_ROWS.map((r) => (
                <li key={r} className="flex gap-3 text-body-15 text-ink">
                  <Tick />
                  {r}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <Link
                href="/pricing"
                className="btn-primary group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[10px] px-5 text-body-15 font-[500]"
              >
                Get Pro
                <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
              <p className="mt-3 text-center text-[12px] text-ink-muted">
                First {F.spots} customers · Cancel anytime · 14-day refund
              </p>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
