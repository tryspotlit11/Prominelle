"use client";

import { useState } from "react";
import Link from "next/link";
import Favicon from "@/components/home/Favicon";
import SiteIcon from "@/components/site/SiteIcon";
import type { IconName } from "@/lib/site-data";
import { PRICING, type BillingInterval } from "@/lib/plans";

/* One plan, one card (founder, 24 Oct). Second pass after the founder's
   review: the list reads like RadarKit's — an icon and two to four words
   per line, numbers first — and the price side keeps one short line under
   the price. Price and button sit together; monthly / yearly names the
   saving; nothing hides behind "contact sales".

   The founding price is shown as a cut from the real list price, with the
   spots left when Polar can tell us; with none left the card shows the list
   price. The button is a plain <a>: a prefetch must never open a checkout. */

type Row = { icon: IconName | "chatgpt"; text: string; badge?: string; note?: string };

const INCLUDED: Row[] = [
  { icon: "agency", text: "5 brands" },
  { icon: "radar", text: "25 prompts per brand", badge: "Real app" },
  { icon: "chatgpt", text: "ChatGPT", note: "More AI soon" },
  { icon: "changelog", text: "Weekly tracking" },
  { icon: "sources", text: "Every cited source" },
  { icon: "compare", text: "Competitors & sentiment" },
  { icon: "guide", text: "Content writer", note: "30 / month" },
  { icon: "check", text: "AI site check" },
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

  return (
    <div className="mx-auto max-w-[56rem] text-left">
      {/* solid backing so the horizon never shows through the card */}
      <div className="rounded-[28px] bg-bg">
        <article aria-labelledby="plan-pro" className="surface-premium relative overflow-hidden rounded-[28px]">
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

          <div className="relative grid grid-cols-1 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            {/* ── price ── */}
            <div className="flex flex-col p-7 sm:p-9">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 id="plan-pro" className="text-title-20 text-ink">
                    Spotlit Pro
                  </h2>
                  <p className="mt-1 text-body-13 text-ink-muted">For brands that want to be named</p>
                </div>
                {yearlyAvailable && (
                  <div
                    role="radiogroup"
                    aria-label="Billing period"
                    className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.03] p-0.5 text-[12px]"
                  >
                    {(["month", "year"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={interval === v}
                        onClick={() => setBilling(v)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-[500] transition-colors duration-150 ${
                          interval === v ? "bg-white/[0.1] text-ink" : "text-ink-muted hover:text-ink-secondary"
                        }`}
                      >
                        {v === "month" ? "Monthly" : "Yearly"}
                        {v === "year" && <span className="ml-1 text-spot">−17%</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {founding && (
                <p className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-spot/[0.12] px-2.5 py-0.5 text-[12px] font-[500] text-spot">
                  <span className="h-1.5 w-1.5 rounded-full bg-spot" aria-hidden />
                  Founding price{spotsLeft !== null ? ` · ${spotsLeft} spots left` : ""}
                </p>
              )}

              <p className={`flex items-end gap-2.5 ${founding ? "mt-3" : "mt-7"}`}>
                <span className="numeric text-display-64 leading-none text-ink">{money(pay)}</span>
                {founding && (
                  <span className="numeric pb-1.5 text-title-20 text-ink-muted line-through decoration-1">{money(list)}</span>
                )}
                <span className="pb-2 text-body-15 text-ink-muted">/ {yearly ? "year" : "month"}</span>
              </p>
              <p className="mt-2 text-body-13 text-ink-muted">
                {founding ? `First ${PRICING.founding.spots} customers. Locked while subscribed.` : "Billed through Polar."}
              </p>

              <div className="mt-auto pt-8">
                <a
                  href={`/api/billing/checkout?interval=${interval}`}
                  className="btn-primary group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[12px] px-6 text-body-15 font-[550]"
                >
                  Get started
                  <span aria-hidden className="transition-transform duration-150 group-hover:translate-x-0.5">
                    →
                  </span>
                </a>
                <p className="mt-3 text-center text-[12px] text-ink-muted">Cancel anytime · 14-day refund</p>
              </div>
            </div>

            {/* ── included ── */}
            <div className="border-t border-white/[0.07] bg-white/[0.015] p-7 sm:p-9 md:border-l md:border-t-0">
              <h3 className="text-body-13 font-[500] text-ink-secondary">Everything included</h3>
              <ul className="mt-5 flex flex-col gap-3.5">
                {INCLUDED.map((r) => (
                  <li key={r.text} className="flex items-center gap-3 text-body-15 text-ink">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-ink-muted">
                      {r.icon === "chatgpt" ? <Favicon domain="chatgpt.com" size={16} /> : <SiteIcon name={r.icon} size={17} />}
                    </span>
                    {r.text}
                    {r.badge && (
                      <span className="rounded-full bg-accent/15 px-2 py-px text-[10px] font-[600] uppercase tracking-[0.06em] text-accent">
                        {r.badge}
                      </span>
                    )}
                    {r.note && <span className="text-body-13 text-ink-muted">{r.note}</span>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </div>

      <p className="mt-6 text-center text-body-15 text-ink-secondary">
        Not sure yet?{" "}
        <Link href="/scan" className="font-[500] text-ink underline-offset-4 hover:text-accent hover:underline">
          Run a free scan →
        </Link>
      </p>
    </div>
  );
}
