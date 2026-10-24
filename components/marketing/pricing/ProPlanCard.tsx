"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckMark } from "@/components/site/pages/existing/kit";
import { PRICING, type BillingInterval } from "@/lib/plans";

/* One plan, one card (founder, 24 Oct). Read like the best of the five
   competitor pages: who it's for, the price, the button right under the
   price (RadarKit), numbers first in the list (Trakkr), monthly / yearly
   with the saving named (Trakkr), nothing hidden behind "contact sales"
   (Profound's weak spot for small brands).

   The founding price is shown as a cut from the real list price, with the
   spots left when Polar can tell us. With no spots left the card simply
   shows the list price. The button is a plain <a>: a prefetch must never
   open a checkout. */

const INCLUDED: { lead: string; rest: string }[] = [
  { lead: "25 buying questions", rest: "per brand, picked for your market" },
  { lead: "Every week", rest: "re-asked in the real ChatGPT app" },
  { lead: "Up to 5 brands", rest: "yours, or your clients'" },
  { lead: "Every page cited", rest: "in each answer, with a link" },
  { lead: "Your rank", rest: "against competitors, plus sentiment" },
  { lead: "30 pages a month", rest: "written or improved by AI, for the gaps" },
  { lead: "Site check", rest: "can AI crawlers read your site" },
];

function money(n: number): string {
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}

export default function ProPlanCard({
  spotsLeft,
  yearlyAvailable,
}: {
  /** null = unknown (billing off or Polar unreachable) */
  spotsLeft: number | null;
  yearlyAvailable: boolean;
}) {
  const [interval, setBilling] = useState<BillingInterval>("month");
  const yearly = interval === "year";
  const founding = spotsLeft === null || spotsLeft > 0;

  const list = yearly ? PRICING.yearly : PRICING.monthly;
  const pay = founding ? (yearly ? PRICING.founding.yearly : PRICING.founding.monthly) : list;
  const perMonth = yearly ? pay / 12 : null;

  return (
    <div className="mx-auto max-w-[62rem] text-left">
      {/* solid backing so the horizon never shows through the card */}
      <div className="rounded-[28px] bg-bg">
        <article
          aria-labelledby="plan-pro"
          className="surface-premium relative overflow-hidden rounded-[28px]"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(60% 55% at 18% 0%, rgb(214 227 255 / 0.09), transparent 70%)" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-10 right-10 top-0 h-px"
            style={{ background: "linear-gradient(90deg, transparent, rgb(214 227 255 / 0.6), transparent)" }}
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            {/* ── price side ── */}
            <div className="flex flex-col p-7 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 id="plan-pro" className="text-title-24 text-ink">
                    Spotlit Pro
                  </h2>
                  <p className="mt-1 text-body-15 text-ink-secondary">For brands that want ChatGPT to name them.</p>
                </div>
                {yearlyAvailable && (
                  <div
                    role="radiogroup"
                    aria-label="Billing period"
                    className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.03] p-1 text-body-13"
                  >
                    {(["month", "year"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={interval === v}
                        onClick={() => setBilling(v)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 font-[500] transition-colors duration-150 ${
                          interval === v ? "bg-white/[0.1] text-ink" : "text-ink-muted hover:text-ink-secondary"
                        }`}
                      >
                        {v === "month" ? "Monthly" : "Yearly"}
                        {v === "year" && <span className="ml-1.5 text-spot">2 months free</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {founding && (
                <p className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-spot/[0.12] px-3 py-1 text-body-13 font-[500] text-spot">
                  <span className="h-1.5 w-1.5 rounded-full bg-spot" aria-hidden />
                  Founding price
                  {spotsLeft !== null && (
                    <span className="text-spot/80">
                      · {spotsLeft} of {PRICING.founding.spots} spots left
                    </span>
                  )}
                </p>
              )}

              <p className={`flex flex-wrap items-end gap-x-3 gap-y-1 ${founding ? "mt-4" : "mt-8"}`}>
                <span className="numeric text-display-72 leading-none text-ink">{money(pay)}</span>
                {founding && (
                  <span className="numeric pb-2 text-title-24 text-ink-muted line-through decoration-1">
                    {money(list)}
                  </span>
                )}
                <span className="pb-2.5 text-body-15 text-ink-secondary">{yearly ? "a year" : "a month"}</span>
              </p>
              <p className="mt-3 min-h-[3rem] max-w-[42ch] text-body-13 text-ink-muted">
                {yearly && perMonth !== null ? `${money(Math.round(perMonth * 100) / 100)} a month, billed yearly. ` : ""}
                {founding
                  ? `For the first ${PRICING.founding.spots} customers, kept for as long as you stay subscribed. Then ${money(PRICING.monthly)} a month.`
                  : "Cancel any time."}
              </p>

              <div className="mt-auto pt-8">
                <a
                  href={`/api/billing/checkout?interval=${interval}`}
                  className="btn-primary group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[12px] px-6 text-body-15 font-[550] sm:w-auto"
                >
                  {founding ? "Get the founding price" : "Get Spotlit Pro"}
                  <span aria-hidden className="transition-transform duration-150 group-hover:translate-x-0.5">
                    →
                  </span>
                </a>
                <p className="mt-3 text-body-13 text-ink-muted">
                  Secure checkout by Polar · Cancel any time · 14-day refund
                </p>
              </div>
            </div>

            {/* ── what's in it ── */}
            <div className="border-t border-white/[0.07] bg-white/[0.015] p-7 sm:p-10 lg:border-l lg:border-t-0">
              <h3 className="text-body-13 font-[550] uppercase tracking-[0.08em] text-ink-muted">Everything included</h3>
              <ul className="mt-6 flex flex-col gap-4">
                {INCLUDED.map((item) => (
                  <li key={item.lead} className="flex gap-3 text-body-15">
                    <CheckMark className="mt-[3px]" />
                    <span>
                      <span className="font-[550] text-ink">{item.lead}</span>{" "}
                      <span className="text-ink-secondary">{item.rest}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-7 border-t border-white/[0.07] pt-5 text-body-13 text-ink-muted">
                Answers from the real ChatGPT app. Perplexity and Google AI come next, at no extra cost to founding customers.
              </p>
            </div>
          </div>
        </article>
      </div>

      <p className="mt-6 text-center text-body-15 text-ink-secondary">
        Not sure yet?{" "}
        <Link href="/scan" className="font-[500] text-ink underline-offset-4 hover:text-accent hover:underline">
          Run one free scan
        </Link>{" "}
        and see where ChatGPT puts you. No card.
      </p>
    </div>
  );
}
