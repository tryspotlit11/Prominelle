"use client";

import { useState } from "react";
import Favicon from "@/components/home/Favicon";
import { feeRows } from "@/lib/calc/fees";
import { NumberField } from "./ui";

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/* What each way of taking SaaS payments costs a month. The two groups are kept
   apart on purpose: a merchant of record also does the sales tax work. */
export default function PaymentFees() {
  const [volume, setVolume] = useState(10000);
  const [average, setAverage] = useState(50);
  const [foreign, setForeign] = useState(30);
  const s = { volume: Math.max(1, volume), average: Math.max(1, average), foreign };
  const rows = feeRows(s);
  const top = Math.max(...rows.map((r) => r.month));

  return (
    <div className="grid gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="surface-premium flex flex-col gap-8 rounded-[20px] p-6 sm:p-8 lg:self-start">
        <h3 className="text-title-24 text-ink">Your sales</h3>
        <NumberField label="Card sales a month" prefix="$" value={volume} onChange={setVolume} min={100} max={1000000} sliderMax={100000} step={100} />
        <NumberField label="Average payment" prefix="$" value={average} onChange={setAverage} min={1} max={10000} sliderMax={500} />
        <NumberField label="Paid with non-US cards" suffix="%" value={foreign} onChange={setForeign} min={0} max={100} />
      </div>

      <div className="rounded-[20px] border border-white/[0.08] bg-surface p-6 sm:p-8">
        <p role="status" className="sr-only">Cheapest: {rows[0].name}, {usd(rows[0].month)} a month</p>
        {[
          { title: "They handle sales tax and VAT", sub: "Merchant of record", items: rows.filter((r) => r.tax) },
          { title: "You handle sales tax yourself", sub: "Payment and billing tools", items: rows.filter((r) => !r.tax) },
        ].map((g, k) => (
          <div key={g.title} className={k ? "mt-8" : ""}>
            <h3 className="text-title-20 text-ink">{g.title}</h3>
            <p className="mt-1 text-body-13 text-ink-muted">{g.sub}</p>
            <ul className="mt-4">
              {g.items.map((r) => (
                <li key={r.name} className="border-t border-white/[0.07] py-4">
                  <div className="flex items-center gap-3">
                    <Favicon domain={r.domain} size={28} className="!rounded-[8px]" />
                    <a href={r.url} rel="nofollow noopener" target="_blank" className="min-w-0 flex-1 text-body-15 font-[500] text-ink underline-offset-4 hover:underline">{r.name}</a>
                    <p className="shrink-0 text-right">
                      <span className="numeric block text-title-20 text-ink">{usd(r.month)}</span>
                      <span className="numeric block text-body-13 text-ink-muted">{((r.month / s.volume) * 100).toFixed(1)}%</span>
                    </p>
                  </div>
                  <div aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-white/45 transition-[width] duration-300" style={{ width: `${(r.month / top) * 100}%` }} />
                  </div>
                  <p className="mt-2 text-body-13 text-ink-muted">{r.how}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
