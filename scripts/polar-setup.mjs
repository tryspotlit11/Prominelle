/* Creates (or finds) Spotlit's Polar products and founding discounts, then
   prints the env lines lib/billing.ts reads. Safe to run again: everything
   it creates is tagged with metadata.spotlit and reused on the next run.

     node scripts/polar-setup.mjs                 # uses .env.local
     node scripts/polar-setup.mjs .env.production.local

   Needs POLAR_ACCESS_TOKEN (scopes: products:read/write,
   discounts:read/write) and POLAR_SERVER (sandbox | production) in that
   file. Prices come from lib/plans.ts PRICING; keep the two in step. */

import { readFileSync } from "node:fs";
import { createPolar } from "@polar-sh/sdk/2026-10";

const PRICING = { monthly: 29, yearly: 290, founding: { monthly: 19, yearly: 190, spots: 100 } };

const file = process.argv[2] ?? ".env.local";
const vars = Object.fromEntries(
  readFileSync(file, "utf8")
    .split(/\r?\n/)
    .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/))
    .filter(Boolean)
    .map(([, k, v]) => [k, v.replace(/^["']|["']$/g, "")]),
);
const token = vars.POLAR_ACCESS_TOKEN;
const environment = vars.POLAR_SERVER === "production" ? "production" : "sandbox";
if (!token) throw new Error(`POLAR_ACCESS_TOKEN missing in ${file}`);

const polar = createPolar({ accessToken: token, environment, timeout: 30 });
console.log(`Polar ${environment} (from ${file})\n`);

const cents = (usd) => Math.round(usd * 100);

async function all(list) {
  const out = [];
  for (let page = 1; ; page++) {
    const res = await list(page);
    out.push(...res.items);
    if (page >= (res.pagination?.max_page ?? 1)) return out;
  }
}

const products = await all((page) => polar.products.list({ is_archived: false, limit: 100, page }));
const discounts = await all((page) => polar.discounts.list({ limit: 100, page }));

function fixedPrice(p) {
  return p.prices?.find((x) => x.amount_type === "fixed" && !x.is_archived);
}

async function ensureProduct(tag, interval, usd, name, preferId) {
  const matches = (p) =>
    p.recurring_interval === interval && fixedPrice(p)?.price_amount === cents(usd) && !p.is_archived;
  const found =
    products.find((p) => p.metadata?.spotlit === tag) ??
    products.find((p) => p.id === preferId && matches(p)) ??
    products.find((p) => matches(p) && /spotlit/i.test(p.name));
  if (found) {
    console.log(`= product ${tag}: reusing "${found.name}" (${found.id})`);
    return found.id;
  }
  const created = await polar.products.create({
    name,
    description:
      "Track how the real ChatGPT app talks about your brand: 25 buying questions per brand re-checked every week, every page it cites, your competitors, and what to fix next.",
    recurring_interval: interval,
    prices: [{ amount_type: "fixed", price_amount: cents(usd), price_currency: "usd" }],
    metadata: { spotlit: tag },
  });
  console.log(`+ product ${tag}: created "${name}" (${created.id})`);
  return created.id;
}

async function ensureDiscount(tag, productId, offUsd, name) {
  const found = discounts.find((d) => d.metadata?.spotlit === tag);
  if (found) {
    console.log(`= discount ${tag}: reusing "${found.name}" (${found.id}), used ${found.redemptions_count}`);
    return found.id;
  }
  const created = await polar.discounts.create({
    type: "fixed",
    name,
    amount: cents(offUsd),
    currency: "usd",
    duration: "forever",
    max_redemptions: PRICING.founding.spots,
    max_redemptions_per_customer: 1,
    products: [productId],
    metadata: { spotlit: tag },
  });
  console.log(`+ discount ${tag}: created "${name}" (${created.id})`);
  return created.id;
}

const monthly = await ensureProduct("pro-month", "month", PRICING.monthly, "Spotlit Pro", vars.POLAR_PRO_PRODUCT_ID);
const yearly = await ensureProduct("pro-year", "year", PRICING.yearly, "Spotlit Pro (yearly)", vars.POLAR_PRO_YEARLY_PRODUCT_ID);
const dMonth = await ensureDiscount(
  "founding-month",
  monthly,
  PRICING.monthly - PRICING.founding.monthly,
  "Founding price (first 100)",
);
const dYear = await ensureDiscount(
  "founding-year",
  yearly,
  PRICING.yearly - PRICING.founding.yearly,
  "Founding price, yearly (first 100)",
);

console.log(`
Put these in ${environment === "production" ? "Vercel (Production)" : file}:

POLAR_SERVER=${environment}
POLAR_PRO_PRODUCT_ID=${monthly}
POLAR_PRO_YEARLY_PRODUCT_ID=${yearly}
POLAR_FOUNDING_DISCOUNT_ID=${dMonth}
POLAR_FOUNDING_YEARLY_DISCOUNT_ID=${dYear}
`);
