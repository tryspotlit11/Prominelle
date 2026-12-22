import { getPlan, PLAN_PRICING, FOUNDING_SPOTS, type PaidPlanId } from "@/lib/plans";
import { MAX_COMPETITORS, MAX_PROMPTS } from "@/lib/scan-setup";

/* The words for the two plans, in one place: the pricing page, the home
   pricing block and Settings → Plan all read these, so a price or a limit
   is never written twice. Only what is built goes here (21 Dec). */

export const AI_APPS = ["ChatGPT", "Google AI Mode", "Gemini"] as const;
export const AI_APP_SITES: Record<(typeof AI_APPS)[number], string> = {
  ChatGPT: "chatgpt.com",
  "Google AI Mode": "google.com",
  Gemini: "gemini.google.com",
};

export interface PlanCopy {
  id: PaidPlanId;
  name: string;
  /** who it is for, one line */
  forWho: string;
  monthly: number;
  yearly: number;
  founding: { monthly: number; yearly: number };
  /** the card's short list, most important first */
  bullets: string[];
  cta: string;
}

const pro = getPlan("pro");
const growth = getPlan("growth");

export const PLAN_COPY: PlanCopy[] = [
  {
    id: "pro",
    name: pro.name,
    forWho: "One product, one country",
    monthly: PLAN_PRICING.pro.monthly,
    yearly: PLAN_PRICING.pro.yearly,
    founding: PLAN_PRICING.pro.founding,
    bullets: [
      "1 brand in 1 country",
      `${MAX_PROMPTS} buyer questions`,
      "ChatGPT, Google AI Mode and Gemini",
      "Checked every week",
      `${pro.contentPerMonth} pages a month written by AI`,
      "This week's 3 moves, with proof",
    ],
    cta: "Start with Pro",
  },
  {
    id: "growth",
    name: growth.name,
    forWho: "More brands or countries",
    monthly: PLAN_PRICING.growth.monthly,
    yearly: PLAN_PRICING.growth.yearly,
    founding: PLAN_PRICING.growth.founding,
    bullets: [
      `${growth.places} places: brands or countries, any mix`,
      `${MAX_PROMPTS} buyer questions per place`,
      "ChatGPT, Google AI Mode and Gemini",
      "Checked every day",
      `${growth.contentPerMonth} pages a month written by AI`,
      "Everything in Pro",
    ],
    cta: "Start with Growth",
  },
];

export { FOUNDING_SPOTS };

/** The compare table: one row per thing a buyer weighs. true = included. */
export type Cell = string | boolean;
export const COMPARE: { group: string; rows: { label: string; hint?: string; pro: Cell; growth: Cell }[] }[] = [
  {
    group: "Track",
    rows: [
      { label: "AI apps asked", hint: "The real apps, logged out, like a new buyer", pro: "All 3", growth: "All 3" },
      { label: "Brands or countries", hint: "One brand in one country is one place", pro: "1", growth: `${growth.places}` },
      { label: "Buyer questions", pro: `${MAX_PROMPTS}`, growth: `${MAX_PROMPTS} per place` },
      { label: "How often we check", hint: "More checks = a steadier number and faster proof", pro: "Every week", growth: "Every day" },
      { label: "Competitors compared", pro: `Up to ${MAX_COMPETITORS}`, growth: `Up to ${MAX_COMPETITORS}` },
      { label: "Every page AI cites", pro: true, growth: true },
      { label: "How AI talks about you (sentiment)", pro: true, growth: true },
      { label: "Email when something changes", pro: true, growth: true },
    ],
  },
  {
    group: "Improve",
    rows: [
      { label: "This week's 3 moves", hint: "The fixes that matter most, ranked", pro: true, growth: true },
      { label: "Pages written or improved by AI", pro: `${pro.contentPerMonth} a month`, growth: `${growth.contentPerMonth} a month` },
      { label: "Ask AI chat about your report", pro: "Fair use", growth: "Fair use" },
      { label: "Send drafts to your CMS", hint: "WordPress, Ghost, Webflow, Shopify, webhook", pro: true, growth: true },
      { label: "Use Spotlit inside Claude or ChatGPT (MCP)", pro: true, growth: true },
    ],
  },
  {
    group: "Billing",
    rows: [
      { label: "Cancel any time", pro: true, growth: true },
      { label: "Full refund in the first 14 days", pro: true, growth: true },
    ],
  },
];
