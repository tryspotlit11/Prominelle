"use client";

import { useState } from "react";
import Link from "next/link";
import Favicon from "@/components/home/Favicon";
import type { BillingInterval } from "@/lib/plans";
import { AI_APPS, AI_APP_SITES, FOUNDING_SPOTS, type PlanCopy } from "@/lib/plan-copy";

/* Two plans, side by side (founder, 21 Dec; was one Pro card).

   Learned from the pricing pages read 20 Dec: Trakkr and Rank Prompt say
   "every AI on every plan, no per-model fees" right above the cards, so
   the only choice left is size; RadarKit and Trakkr put a Monthly / Yearly
   switch with the saving named; everyone keeps price and button together.
   Dropped: credit calculators (Rank Prompt), add-on menus (Trakkr), a
   "most popular" badge we have no numbers for.

   The founding price is shown as a cut from the real list price. The spots
   count only shows once some are taken: "100 left" would only say that
   nobody has bought yet. Buttons are plain <a>: a prefetch must never open
   a checkout. */

export default function PlanCards({
  plans,
  spotsLeft,
  yearlyAvailable,
}: {
  plans: PlanCopy[];
  /** null = unknown (billing off or Polar unreachable) */
  spotsLeft: number | null;
  yearlyAvailable: boolean;
}) {
  const [interval, setInterval] = useState<BillingInterval>("month");
  const yearly = interval === "year";
  const founding = spotsLeft === null || spotsLeft > 0;
  const showCount = spotsLeft !== null && spotsLeft > 0 && spotsLeft < FOUNDING_SPOTS * 0.9;

  return (
    <div className="mx-auto max-w-[60rem] text-left">
      <div className="flex flex-col items-center gap-4">
        <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-body-13 text-ink-secondary">
          <span>Every plan asks</span>
          {AI_APPS.map((a) => (
            <span key={a} className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-ink">
              <Favicon domain={AI_APP_SITES[a]} size={14} className="!rounded-full !p-0" />
              {a}
            </span>
          ))}
          <span>· no per-AI fees</span>
        </p>
        {yearlyAvailable && (
          <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.03] p-0.5 text-body-13">
            {(["month", "year"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={interval === v}
                onClick={() => setInterval(v)}
                className={`min-h-9 cursor-pointer rounded-full px-4 font-[500] transition-colors duration-150 ${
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

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {plans.map((p, i) => {
          const list = yearly ? p.yearly : p.monthly;
          const pay = founding ? (yearly ? p.founding.yearly : p.founding.monthly) : list;
          const strong = i === 1;
          return (
            <article
              key={p.id}
              aria-labelledby={`plan-${p.id}`}
              className={`relative flex flex-col overflow-hidden rounded-[24px] bg-bg p-7 sm:p-8 ${
                strong ? "surface-premium" : "border border-white/[0.08]"
              }`}
            >
              {strong && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute left-10 right-10 top-0 h-px"
                  style={{ background: "linear-gradient(90deg, transparent, rgb(214 227 255 / 0.6), transparent)" }}
                />
              )}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id={`plan-${p.id}`} className="text-title-20 text-ink">
                    {p.name}
                  </h2>
                  <p className="mt-1 text-body-13 text-ink-muted">{p.forWho}</p>
                </div>
                <span className="rounded-full border border-white/[0.1] px-2.5 py-0.5 text-[12px] font-[500] text-ink-secondary">
                  {p.id === "growth" ? "Checked daily" : "Start here"}
                </span>
              </div>

              {founding && (
                <p className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-spot/[0.12] px-2.5 py-0.5 text-[12px] font-[500] text-spot">
                  <span className="h-1.5 w-1.5 rounded-full bg-spot" aria-hidden />
                  Founding price{showCount ? ` · ${spotsLeft} left` : ""}
                </p>
              )}
              <p className={`flex items-end gap-2.5 ${founding ? "mt-3" : "mt-6"}`}>
                <span className="numeric text-display-64 leading-none text-ink">${pay}</span>
                {founding && <span className="numeric pb-1.5 text-title-20 text-ink-muted line-through decoration-1">${list}</span>}
                <span className="pb-2 text-body-15 text-ink-muted">/ {yearly ? "year" : "month"}</span>
              </p>
              <p className="mt-2 text-body-13 text-ink-muted">
                {founding ? `First ${FOUNDING_SPOTS} customers. Kept while you stay subscribed.` : "Billed through Polar."}
              </p>

              <ul className="mt-7 flex flex-col gap-3 border-t border-white/[0.07] pt-6">
                {p.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-body-15 text-ink">
                    <Check />
                    {b}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <a
                  href={`/api/billing/checkout?plan=${p.id}&interval=${interval}`}
                  className={`group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[12px] px-6 text-body-15 font-[550] ${
                    strong ? "btn-primary" : "btn-ghost border border-white/[0.12]"
                  }`}
                >
                  {p.cta}
                  <span aria-hidden className="transition-transform duration-150 group-hover:translate-x-0.5">
                    →
                  </span>
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-body-13 text-ink-muted">
        <span>Secure checkout by Polar</span>
        <span aria-hidden>·</span>
        <span>Cancel anytime</span>
        <span aria-hidden>·</span>
        <span>Full refund in 14 days</span>
        <span aria-hidden>·</span>
        <Link href="/scan" className="font-[500] text-ink underline-offset-4 hover:text-accent hover:underline">
          Or run a free scan first →
        </Link>
      </p>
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
