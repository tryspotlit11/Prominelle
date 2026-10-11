import { FACTS } from "@/lib/site-data";
import { getPlan, type Plan } from "@/lib/plans";
import { CheckMark, Chip, PrimaryButton } from "@/components/site/pages/existing/kit";

/* Free and Pro side by side, straight from lib/plans.ts so the page can
   never disagree with what the app enforces. TEST pricing (11 Oct): the
   founder decides real prices before launch. "Upgrade to Pro" goes to the
   Polar checkout (sign-in first when needed). It is a plain <a>, not a
   Next <Link>: a prefetch must never open a checkout. */

function limits(plan: Plan): string[] {
  return [
    `${plan.brands} ${plan.brands === 1 ? "brand" : "brands"}`,
    `${plan.scansPerMonth ?? "Unlimited"} scans a month`,
    "Weekly re-check of your brands",
  ];
}

export default function PlanCards({ included }: { included: string[] }) {
  const free = getPlan("free");
  const pro = getPlan("pro");
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* solid backing so the horizon never shows through the card */}
      <div className="rounded-[24px] bg-bg">
        <article
          aria-labelledby="plan-free"
          className="relative flex h-full flex-col rounded-[24px] border border-white/[0.1] bg-white/[0.015] p-6 sm:p-8"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="plan-free" className="text-title-20 text-ink">
              {free.name}
            </h2>
            <Chip>No card</Chip>
          </div>
          <p className="mt-7 flex items-end gap-3">
            <span className="numeric text-display-72 leading-none text-ink">$0</span>
            <span className="pb-2 text-body-15 text-ink-secondary">forever</span>
          </p>
          <p className="mt-4 max-w-[40ch] text-body-15 text-ink-secondary">
            See where ChatGPT puts you, the pages it reads and what to fix.
          </p>
          <ul className="mt-7 flex flex-col gap-3 border-t border-white/[0.07] pt-6">
            {limits(free).map((item) => (
              <li key={item} className="flex gap-3 text-body-15 text-ink-secondary">
                <CheckMark className="mt-[3px]" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <PrimaryButton>Start free</PrimaryButton>
            <p className="mt-3 text-body-13 text-ink-muted">{FACTS.priceDetail}.</p>
          </div>
        </article>
      </div>

      <div className="rounded-[24px] bg-bg">
        <article
          aria-labelledby="plan-pro"
          className="surface-premium relative flex h-full flex-col overflow-hidden rounded-[24px] p-6 sm:p-8"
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
              <h2 id="plan-pro" className="text-title-20 text-ink">
                {pro.name}
              </h2>
              <Chip tone="accent">For growing brands</Chip>
            </div>
            <p className="mt-7 flex items-end gap-3">
              <span className="numeric text-display-72 leading-none text-ink">${pro.price}</span>
              <span className="pb-2 text-body-15 text-ink-secondary">a month</span>
            </p>
            <p className="mt-4 max-w-[40ch] text-body-15 text-ink-secondary">
              Track more brands and run more scans. Cancel any time.
            </p>
            <ul className="mt-7 flex flex-col gap-3 border-t border-white/[0.07] pt-6">
              {limits(pro).map((item) => (
                <li key={item} className="flex gap-3 text-body-15 text-ink-secondary">
                  <CheckMark className="mt-[3px]" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <a
                href="/api/billing/checkout"
                className="btn-primary group inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-5 text-body-15 font-[500]"
              >
                Upgrade to Pro
              </a>
              <p className="mt-3 text-body-13 text-ink-muted">Secure checkout by Polar.</p>
            </div>
          </div>
        </article>
      </div>

      <div className="rounded-[24px] bg-bg lg:col-span-2">
        <div className="rounded-[24px] border border-white/[0.07] bg-white/[0.01] p-6 sm:px-8">
          <h3 className="text-body-13 font-[550] text-ink">Both plans include everything that&apos;s built</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {included.map((item) => (
              <li key={item} className="flex gap-3 text-body-15 text-ink-secondary">
                <CheckMark className="mt-[3px]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
