/* What a SaaS pays to take payments: card fee, billing fee and merchant of
   record fee together. Used by /tools/saas-payment-fee-calculator and inside
   two shortlists. Published US prices, read December 31, 2026. Pure arithmetic. */

export const FEES_READ = "2026-12-31";

export type Sales = {
  /** card sales a month, in dollars */
  volume: number;
  /** average payment */
  average: number;
  /** % of payments made with a card from outside the US */
  foreign: number;
};

type Provider = {
  name: string;
  domain: string;
  url: string;
  /** it is the seller on paper, so it handles sales tax and VAT */
  tax: boolean;
  /** monthly cost in dollars */
  cost: (s: Sales) => number;
  how: string;
};

const count = (s: Sales) => s.volume / s.average;
const abroad = (s: Sales) => s.volume * (s.foreign / 100);
const fee = (pct: number, fixed: number, abroadPct = 0, subPct = 0) => (s: Sales) =>
  (s.volume * (pct + subPct)) / 100 + count(s) * fixed + (abroad(s) * abroadPct) / 100;

/* Stripe: 2.9% + 30c per card payment, +1.5% for international cards. */
const card = fee(2.9, 0.3, 1.5);

export const PROVIDERS: Provider[] = [
  { name: "Stripe + Stripe Billing", domain: "stripe.com", url: "https://stripe.com/pricing", tax: false, cost: (s) => card(s) + s.volume * 0.007, how: "2.9% + 30¢, plus 0.7% for billing. Foreign cards +1.5%" },
  { name: "Stripe + Chargebee", domain: "chargebee.com", url: "https://www.chargebee.com/pricing/", tax: false, cost: (s) => card(s) + Math.min(s.volume * 0.008, 99 + s.volume * 0.0065), how: "Stripe card fee, plus 0.80%, or $99 + 0.65% if that is less" },
  { name: "Stripe Managed Payments", domain: "stripe.com", url: "https://support.stripe.com/questions/stripe-managed-payments-pricing-and-payment-methods", tax: true, cost: (s) => card(s) + s.volume * 0.042, how: "3.5% on top of the Stripe card fee, plus 0.7% for subscriptions" },
  { name: "Creem", domain: "creem.io", url: "https://www.creem.io/pricing", tax: true, cost: fee(3.9, 0.4), how: "3.9% + 40¢" },
  { name: "Dodo Payments", domain: "dodopayments.com", url: "https://dodopayments.com/pricing", tax: true, cost: fee(4, 0.4, 1.5, 0.5), how: "4% + 40¢, subscriptions +0.5%, foreign cards +1.5%" },
  { name: "Polar", domain: "polar.sh", url: "https://polar.sh/resources/pricing", tax: true, cost: (s) => Math.min(fee(5, 0.5, 1.5)(s), 20 + fee(3.8, 0.4, 1.5)(s), 100 + fee(3.6, 0.35, 1.5)(s), 400 + fee(3.4, 0.3, 1.5)(s)), how: "5% + 50¢ free plan, less on paid plans. We use the cheapest. Foreign cards +1.5%" },
  { name: "Paddle", domain: "paddle.com", url: "https://www.paddle.com/pricing", tax: true, cost: fee(5, 0.5), how: "5% + 50¢" },
];

export const feeRows = (s: Sales) => PROVIDERS.map((p) => ({ ...p, month: p.cost(s) })).sort((a, b) => a.month - b.month);
