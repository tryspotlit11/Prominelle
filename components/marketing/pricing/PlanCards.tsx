"use client";

import { useState } from "react";
import Link from "next/link";
import type { BillingInterval } from "@/lib/plans";
import { AiLogoStack } from "@/components/app/AiLogo";
import { INCLUDED, type PlanCopy } from "@/lib/plan-copy";

/* Two plans in one panel (rebuilt 23 Dec).

   From the pages we looked at: one joined panel with a Monthly / Yearly
   switch on its edge (Trakkr), the button straight under the price (all of
   them), label-and-number rows instead of sentences (AIclicks). What both
   plans share is said once underneath, so the two columns only show what
   really differs. No "most popular" badge and no customer logos: we have
   no numbers for either yet.

   Buttons are plain <a>: a prefetch must never open a checkout. */

export default function PlanCards({ plans, yearlyAvailable, growthAvailable = true }: { plans: PlanCopy[]; yearlyAvailable: boolean; /** false until Growth has a checkout: the button opens Contact instead of a dead end */ growthAvailable?: boolean }) {
  const [interval, setInterval] = useState<BillingInterval>("month");
  const yearly = interval === "year";

  return (
    <div className="mx-auto max-w-[60rem] text-left">
      {yearlyAvailable && (
        <div className="relative z-10 -mb-5 flex justify-center">
          <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full border border-white/[0.12] bg-[#141416] p-1 text-body-13 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.8)]">
            {(["month", "year"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={interval === v}
                onClick={() => setInterval(v)}
                className={`min-h-8 cursor-pointer rounded-full px-4 font-[500] transition-colors duration-150 ${
                  interval === v ? "bg-white/[0.12] text-ink" : "text-ink-muted hover:text-ink-secondary"
                }`}
              >
                {v === "month" ? "Monthly" : "Yearly"}
                {v === "year" && <span className="ml-1.5 text-spot">2 months free</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="surface-premium overflow-hidden !rounded-[24px] !bg-[#0c0c0d]">
        <div className="grid md:grid-cols-2">
          {plans.map((p, i) => (
            <article
              key={p.id}
              aria-labelledby={`plan-${p.id}`}
              className={`flex flex-col p-6 pt-10 sm:p-9 sm:pt-12 ${i ? "border-t border-white/[0.07] bg-white/[0.025] md:border-l md:border-t-0" : ""}`}
            >
              <h2 id={`plan-${p.id}`} className="text-[1.25rem] font-[550] tracking-[-0.015em] text-ink">
                {p.name}
              </h2>
              <p className="mt-1 text-body-15 text-ink-muted">{p.forWho}</p>

              <p className="mt-6 flex items-end gap-2">
                <span className="numeric text-[3.25rem] font-[500] leading-none tracking-[-0.035em] text-ink">${yearly ? p.yearly : p.monthly}</span>
                <span className="pb-1 text-body-15 text-ink-muted">/ {yearly ? "year" : "month"}</span>
              </p>
              {yearlyAvailable && (
                <p className="mt-2 text-body-13 text-ink-muted">
                  {yearly ? `Instead of $${(p.monthly * 12).toLocaleString("en-US")} paid monthly` : `Or $${p.yearly} a year`}
                </p>
              )}

              <a
                href={p.id === "growth" && !growthAvailable ? "/contact" : `/api/billing/checkout?plan=${p.id}&interval=${interval}`}
                className={`group mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[12px] px-6 text-body-15 font-[550] ${i ? "btn-primary" : "btn-ghost"}`}
              >
                {p.id === "growth" && !growthAvailable ? "Contact us for Growth" : p.cta}
                <span aria-hidden className="transition-transform duration-150 group-hover:translate-x-0.5">
                  →
                </span>
              </a>

              <dl className="mt-7 divide-y divide-white/[0.06]">
                {p.specs.map((s) => (
                  <div key={s.label} className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-body-15 text-ink-secondary">{s.label}</dt>
                    <dd className="numeric text-right text-body-15 font-[550] text-ink">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>

        <div className="border-t border-white/[0.07] p-6 sm:p-9">
          <h3 className="text-body-15 font-[550] text-ink">In both plans</h3>
          <ul className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {INCLUDED.map((x) => (
              <li key={x.title} className="flex items-start gap-3">
                <Check />
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-body-15 font-[500] text-ink">
                    {x.title}
                    {x.logos && <AiLogoStack size={18} />}
                  </p>
                  <p className="mt-0.5 text-body-13 text-ink-muted">{x.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/[0.07] bg-white/[0.025] p-6 sm:flex-row sm:items-center sm:justify-between sm:px-9">
          <p className="text-body-15 text-ink-secondary">
            <span className="font-[550] text-ink">Not sure yet?</span> Your first scan is free. See what AI says about you, then decide.
          </p>
          <Link href="/scan" className="btn-ghost inline-flex min-h-11 shrink-0 items-center justify-center rounded-[12px] px-5 text-body-15 font-[500]">
            Run a free scan
          </Link>
        </div>
      </div>

      <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-body-13 text-ink-muted">
        {["Full refund in the first 14 days", "Cancel any time", "Secure checkout by Polar"].map((t) => (
          <li key={t} className="inline-flex items-center gap-2">
            <span aria-hidden className="h-1 w-1 rounded-full bg-ink-faint" />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Check() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="mt-0.5 shrink-0 text-accent">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}
