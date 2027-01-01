"use client";

import { useState } from "react";
import { Card, NumberField, SelectField, Stat } from "../ui";

const n = (s: string) => Number(s) || 0;
const usd = (x: number) => `${x < 0 ? "-" : ""}$${Math.abs(x).toLocaleString("en-US", Number.isInteger(x) || Math.abs(x) >= 100 ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (x: number, d = 1) => `${x.toLocaleString("en-US", { maximumFractionDigits: d })}%`;

export function PromptCalculator() {
  const [products, setProducts] = useState("1");
  const [buyers, setBuyers] = useState("2");
  const [rivals, setRivals] = useState("3");
  const [countries, setCountries] = useState("1");
  const [apps, setApps] = useState("3");
  const [often, setOften] = useState("Every week");
  const p = Math.min(20, Math.max(1, n(products)));
  const b = Math.min(10, n(buyers));
  const r = Math.min(10, n(rivals));
  const c = Math.min(30, Math.max(1, n(countries)));
  const rows: [string, number, string][] = [
    ["Best in category", p * 4, "best [product], top [product] for [year]"],
    ["For a kind of buyer", p * b * 2, "best [product] for [buyer]"],
    ["Problems to solve", p * 4, "how do I [problem]?"],
    ["Comparisons and alternatives", r * 2, "[rival] alternatives, [you] vs [rival]"],
    ["Price", p * 2, "cheapest [product] that is good"],
    ["Your own name", 2, "what is [you]? is [you] any good?"],
  ];
  const each = rows.reduce((s, x) => s + x[1], 0);
  const total = each * c;
  const runs = { "Every day": 30, "Every week": 4.345, "Once a month": 1 }[often] ?? 4.345;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card title="About your business">
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField label="Products or services" value={products} onChange={setProducts} help="Only the ones you want found" />
          <NumberField label="Kinds of buyer" value={buyers} onChange={setBuyers} help="Such as agencies, schools, startups" />
          <NumberField label="Main rivals" value={rivals} onChange={setRivals} />
          <NumberField label="Countries" value={countries} onChange={setCountries} help="AI answers differ by country" />
          <NumberField label="AI apps to check" value={apps} onChange={setApps} help="ChatGPT, Gemini, AI Mode…" />
          <SelectField label="How often" value={often} onChange={setOften} options={["Every week", "Every day", "Once a month"]} />
        </div>
      </Card>
      <Card title="Questions to track">
        <p className="numeric text-[44px] font-[500] leading-none text-ink" aria-live="polite">{total.toLocaleString("en-US")}</p>
        <p className="mt-2 text-body-15 text-ink-secondary">{Math.round(total * Math.max(1, n(apps)) * runs).toLocaleString("en-US")} AI answers a month at that pace.{total > 50 ? ` Start with the ${Math.min(25, each)} closest to a sale, and add the rest later.` : ""}</p>
        <ul className="mt-5 divide-y divide-white/[0.06]">
          {rows.map(([t, x, ex]) => (
            <li key={t} className="flex justify-between gap-4 py-2.5">
              <span className="min-w-0"><span className="block text-body-15 text-ink">{t}</span><span className="block text-body-13 text-ink-muted">{ex}</span></span>
              <span className="numeric text-body-15 text-ink-secondary">{x * c}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
