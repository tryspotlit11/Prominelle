import { FACTS } from "@/lib/site-data";
import { CheckMark, Chip, PlannedMark, PrimaryButton, TextLink } from "@/components/site/pages/existing/kit";

/* The truth, side by side (30 Sep founder decision, lib/plans.ts): one live
   plan — free, with everything that is built — and paid plans that are not
   priced yet. The paid card lists only features that are not built, each
   labelled Planned, and carries no price and no button to buy. */

export default function PlanCards({ included, planned }: { included: string[]; planned: string[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      {/* solid backing so the horizon never shows through the card */}
      <div className="rounded-[24px] bg-bg">
        <article
          aria-labelledby="plan-free"
          className="surface-premium relative flex h-full flex-col overflow-hidden rounded-[24px] p-6 sm:p-9"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(70% 55% at 25% 0%, rgb(214 227 255 / 0.085), transparent 70%)" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-8 right-8 top-0 h-px"
            style={{ background: "linear-gradient(90deg, transparent, rgb(214 227 255 / 0.595), transparent)" }}
          />

          <div className="relative flex flex-1 flex-col">
            <div className="flex items-center justify-between gap-3">
              <h2 id="plan-free" className="text-title-20 text-ink">
                Free
              </h2>
              <span className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-body-13 font-[550] text-accent">
                <span className="dot-ping relative inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                Available now
              </span>
            </div>

            <p className="mt-7 flex items-end gap-3">
              <span className="numeric text-display-72 leading-none text-ink">$0</span>
              <span className="pb-2 text-body-15 text-ink-secondary">{FACTS.price.toLowerCase()}</span>
            </p>
            <p className="mt-4 max-w-[44ch] text-body-15 text-ink-secondary">
              See where AI puts you, the pages it reads and what to fix. Re-checked every week.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <PrimaryButton />
              <p className="text-center text-body-13 text-ink-muted sm:text-left">{FACTS.priceDetail}.</p>
            </div>

            <div className="mt-8 border-t border-white/[0.07] pt-7">
              <h3 className="text-body-13 font-[550] text-ink">Everything that&apos;s built is included</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {included.map((item) => (
                  <li key={item} className="flex gap-3 text-body-15 text-ink-secondary">
                    <CheckMark className="mt-[3px]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </div>

      <div className="rounded-[24px] bg-bg">
        <article
          aria-labelledby="plan-paid"
          className="relative flex h-full flex-col rounded-[24px] border border-dashed border-white/[0.14] bg-white/[0.015] p-6 sm:p-8"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="plan-paid" className="text-title-20 text-ink">
              Paid plans
            </h2>
            <Chip tone="dashed">Not priced yet</Chip>
          </div>
          <p className="mt-7 text-title-32 text-ink-secondary">No price yet</p>
          <p className="mt-3 text-body-15 text-ink-secondary">
            More volume for teams and agencies, later. Nothing here is built or for sale today.
          </p>

          <ul className="mt-7 flex flex-col gap-3 border-t border-white/[0.07] pt-6">
            {planned.map((item) => (
              <li key={item} className="flex items-center gap-3 text-body-15 text-ink-secondary">
                <PlannedMark />
                <span className="flex-1">{item}</span>
                <span className="text-[11px] font-[500] uppercase tracking-[0.06em] text-ink-muted">Planned</span>
              </li>
            ))}
          </ul>

          <p className="mt-auto pt-7 text-body-13 text-ink-muted">
            If paid plans arrive, you hear first. Nothing switches to paid by itself.
          </p>
          <div className="mt-4">
            <TextLink href="/contact">Tell us what you&apos;d need</TextLink>
          </div>
        </article>
      </div>
    </div>
  );
}
