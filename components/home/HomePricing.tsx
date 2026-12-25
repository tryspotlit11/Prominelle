import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { CTA } from "@/lib/site-data";
import { PLAN_COPY } from "@/lib/plan-copy";

/* Price on the homepage (Trakkr: "Simple pricing. Every plan ships fixes.";
   RadarKit shows it too). Two cards: the free scan and Pro. Growth and the
   checkout are on /pricing. */
const [PRO, GROWTH] = PLAN_COPY;

const FREE_ROWS = ["One full scan of your brand", "Who ChatGPT, Google AI Mode and Gemini name", "Every page they cite", "Your first fixes"];
const PRO_ROWS = [...PRO.specs.map((s) => s.line), "What to do next, drafted and checked for results"];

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
          <h2 id="pricing-title" className="head-fade mt-3 pb-2 text-display-64">
            Simple pricing.
          </h2>
          <p className="mx-auto mt-4 max-w-[40ch] text-body-17 text-ink-secondary">
            Start free. Pro is ${PRO.monthly} a month. Growth is ${GROWTH.monthly}, checked every day.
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
                <p className="mt-1 text-body-13 text-ink-muted">For one product, checked every week</p>
              </div>
            </div>
            <p className="mt-6 flex items-end gap-2.5">
              <span className="numeric text-display-64 leading-none text-ink">${PRO.monthly}</span>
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
                See both plans
                <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
              <p className="mt-3 text-center text-[12px] text-ink-muted">
                Cancel any time · Full refund in 14 days
              </p>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
