import { FACTS } from "@/lib/site-data";
import { PLANS } from "@/lib/plans";
import type { MarkKind } from "./ui";

/* Every competitor fact on /compare, with where it came from.

   Source of truth: the five teardown files in
   marketing/competitors/2026-10-01-website-teardown/ (public pages read
   on 1 Oct 2026; Otterly from Wayback copies, pricing captured 25 Sep 2026,
   because its live site blocks automated visits). Each cell's `src` names
   the file and section. Prices are USD per month on monthly billing unless
   the cell says otherwise. Paraphrased, never quoted at length.

   Spotlit facts come from lib/site-data.ts FACTS, lib/plans.ts and
   docs/PRODUCT_CONTEXT.md §5. */

export const LAST_CHECKED = "1 Oct 2026";

export type Cell = { text: string; mark?: MarkKind; src?: string };

export type Product = {
  id: string;
  name: string;
  domain: string;
  pricingUrl?: string;
  /** Extra note on how/when the facts were read. */
  sourceNote?: string;
  us?: boolean;
};

export const PRODUCTS: Product[] = [
  { id: "reachradar", name: "Spotlit", domain: "reachradar", us: true },
  { id: "profound", name: "Profound", domain: "tryprofound.com", pricingUrl: "https://www.tryprofound.com/pricing" },
  { id: "peec", name: "Peec AI", domain: "peec.ai", pricingUrl: "https://peec.ai/pricing" },
  {
    id: "otterly",
    name: "Otterly.AI",
    domain: "otterly.ai",
    pricingUrl: "https://otterly.ai/pricing",
    sourceNote: "Pricing read from an archived copy dated 25 Sep 2026; its live site blocks automated visits.",
  },
  { id: "trakkr", name: "Trakkr", domain: "trakkr.ai", pricingUrl: "https://trakkr.ai/pricing" },
  { id: "radarkit", name: "RadarKit", domain: "radarkit.ai", pricingUrl: "https://radarkit.ai/pricing" },
];

export type Row = {
  id: string;
  label: string;
  /** One-line explanation under the row label. */
  hint?: string;
  cells: Record<string, Cell>;
};

const FREE_SCANS = PLANS.find((p) => p.id === "free")?.scansPerMonth ?? null;
const PRO_PRICE = PLANS.find((p) => p.id === "pro")?.price ?? 0;
const T = (f: string, s: string) => `${f}.md ${s}`;

export const ROWS: Row[] = [
  {
    id: "best-for",
    label: "Best for",
    cells: {
      reachradar: { text: "Small agencies and marketing teams that want to start free and fix what they find" },
      profound: { text: "Enterprise brands and large agencies, with a sales-led setup", src: T("profound", "§1") },
      peec: { text: "In-house marketing teams and SEO/GEO agencies", src: T("peec", "§1") },
      otterly: { text: "SME and mid-market marketing teams; agencies on higher plans", src: T("otterly", "§1") },
      trakkr: { text: "Brand teams and agencies that want ready-to-run actions", src: T("trakkr", "§1") },
      radarkit: { text: "Individuals to small teams, including local and shopping tracking", src: T("radarkit", "§1") },
    },
  },
  {
    id: "price",
    label: "Cheapest paid plan",
    hint: "Per month, billed monthly",
    cells: {
      reachradar: { text: `$${PRO_PRICE} (Pro). Free plan too` },
      profound: {
        text: "Agencies: $99 + $399 per client workspace. Brands: custom (Enterprise)",
        src: T("profound", "§1, §6 Pricing"),
      },
      peec: { text: "$95 Starter ($80 billed yearly)", src: T("peec", "§6 Pricing for brands") },
      otterly: { text: "$29 Lite ($25 billed yearly)", src: T("otterly", "§6 Pricing") },
      trakkr: { text: "$100 Growth ($1,000 a year)", src: T("trakkr", "§6 Pricing") },
      radarkit: { text: "$29 Lite", src: T("radarkit", "§6 Pricing") },
    },
  },
  {
    id: "free",
    label: "Free use",
    hint: "Ongoing, not a trial",
    cells: {
      reachradar: {
        text: `Yes. ${FACTS.priceDetail}${FREE_SCANS ? ` (${FREE_SCANS} scans a month)` : ""}`,
        mark: "yes",
      },
      profound: { text: "No free plan", mark: "no", src: T("profound", "§6 Pricing") },
      peec: { text: "No free plan", mark: "no", src: T("peec", "§6, §9") },
      otterly: { text: "No free plan; free tools need no sign-up", mark: "no", src: T("otterly", "§1, §9") },
      trakkr: { text: "No free plan; free tools need no sign-up", mark: "no", src: T("trakkr", "§1") },
      radarkit: { text: "No free plan; free llms.txt tools", mark: "no", src: T("radarkit", "§1") },
    },
  },
  {
    id: "trial",
    label: "Trial",
    cells: {
      reachradar: { text: "Not needed. The scan is free" },
      profound: { text: "7 days, 50 prompts a day, 3 engines. Card terms not stated", src: T("profound", "§6 Pricing, §9") },
      peec: {
        text: "7 days. Reviews say no card; its pricing page doesn't say",
        src: T("peec", "§1, §9"),
      },
      otterly: { text: "7 days, no card (14 with a demo)", mark: "yes", src: T("otterly", "§1, §9") },
      trakkr: { text: "14 days, card required", mark: "partial", src: T("trakkr", "§1, §6") },
      radarkit: {
        text: "7 days on every plan. Its FAQ is unclear on payment up front",
        src: T("radarkit", "§1, §6"),
      },
    },
  },
  {
    id: "data",
    label: "How answers are collected",
    hint: "Where they are stronger today",
    cells: {
      reachradar: {
        text: `Simulated: ${FACTS.engine}. We don't read AI apps`,
        mark: "partial",
      },
      profound: {
        text: "Says it uses real AI-search data. 3 engines on trial, up to 9 on Enterprise",
        mark: "yes",
        src: T("profound", "§1, §6 Pricing"),
      },
      peec: {
        text: "Tracks named engines: pick 3 of ChatGPT, AI Mode, AI Overviews, Copilot, Gemini, Naver AI",
        mark: "yes",
        src: T("peec", "§6 Pricing for brands"),
      },
      otterly: {
        text: "Says it uses real web-scraped data. 4 engines on Lite, more as add-ons",
        mark: "yes",
        src: T("otterly", "§6 Pricing, alternatives page"),
      },
      trakkr: { text: "Tracks 8 AI models on every plan", mark: "yes", src: T("trakkr", "§1, §6") },
      radarkit: {
        text: "Says it uses real chat interfaces, not APIs. 6 engines on every plan",
        mark: "yes",
        src: T("radarkit", "§1, §5"),
      },
    },
  },
  {
    id: "before-signup",
    label: "Value before sign-up",
    hint: "What you see without an account",
    cells: {
      reachradar: { text: "A real first finding for your site, no login", mark: "yes" },
      profound: { text: "None; its AEO report asks for details first", mark: "no", src: "00-synthesis.md §1" },
      peec: { text: "None; its GEO report asks for an email first", mark: "no", src: T("peec", "§9") },
      otterly: { text: "Free tools with shareable results; no brand scan", mark: "partial", src: T("otterly", "§6, §9") },
      trakkr: { text: "A teaser finding, then email and card", mark: "partial", src: T("trakkr", "§9") },
      radarkit: { text: "No scan; free llms.txt tools and a browser extension", mark: "no", src: T("radarkit", "§1") },
    },
  },
  {
    id: "fix",
    label: "Fix help + before/after proof",
    cells: {
      reachradar: { text: "Ranked fix list, playbooks and a dated before/after record per fix", mark: "yes" },
      profound: { text: "AI agents that find, draft and measure work", mark: "yes", src: T("profound", "§1") },
      peec: { text: "Action suggestions on every plan", mark: "partial", src: T("peec", "§6 Pricing for brands") },
      otterly: { text: "Recommendations and content audits", mark: "partial", src: T("otterly", "§1, §6") },
      trakkr: { text: "Ready-to-run actions; links AI visits to revenue via GA4", mark: "yes", src: T("trakkr", "§1, §5") },
      radarkit: { text: "Content, outreach and Reddit agents", mark: "yes", src: T("radarkit", "§6 Pricing") },
    },
  },
];

/* "Choose them if…" — written to be fair: each one names where that tool
   is the better pick. */
export const CHOOSE: Record<string, string> = {
  reachradar:
    "You want to start free with no card, see every page behind the answers, and work through a ranked fix list with before/after proof. Simulated answers are fine for now.",
  profound:
    "You're an enterprise brand that needs many engines, SSO and SOC 2 with a sales-led setup, or an agency that wants prospect audit workspaces.",
  peec: "You want daily tracking of the real AI engines with public prices, unlimited users, and plans for brands and for agencies.",
  otterly:
    "You want low-cost daily tracking of real AI engines, with prompt research and content audits, and a trial without a card.",
  trakkr:
    "You want all 8 models in one price, ready-to-run actions and white-label client portals, and a card for the trial is fine.",
  radarkit:
    "You want low-cost tracking from real chat interfaces, down to city level on Enterprise, with agents for content and outreach.",
};

/* Where the paid tools are ahead today. Said plainly. */
export const THEY_LEAD: { title: string; body: string }[] = [
  {
    title: "Real AI app data",
    body: "They track answers from the AI engines themselves (ChatGPT, AI Overviews and others). We simulate with our own model and a live web search.",
  },
  {
    title: "More engines, every day",
    body: "Their plans cover 3 to 9 engines, most with daily runs. We run one engine, with weekly re-checks.",
  },
  {
    title: "Bigger platforms",
    body: "APIs, MCP servers, integrations, team features and enterprise security. We don't offer these yet.",
  },
];

export const WE_DIFFER: { title: string; body: string }[] = [
  {
    title: "Free, with no card",
    body: "None of the five offers ongoing free use. Spotlit has a free plan with no card, and Pro when you need more.",
  },
  {
    title: "Value before sign-up",
    body: "You see a real first finding for your own site before you make an account.",
  },
  {
    title: "Fix, then prove it",
    body: "A ranked list of pages to get onto, playbooks, and a dated before/after record for each fix.",
  },
];
