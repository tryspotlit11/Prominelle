/* One source of truth for everything the marketing site says about itself:
   navigation, product pages, CTA labels and every public fact. Competitors
   all published numbers that contradict each other (see
   marketing/competitors/2026-10-01-website-teardown/00-synthesis.md); keeping
   them here, once, is how ours never will.

   Claim boundary (docs/PRODUCT_CONTEXT.md §6, updated 25 Dec): every scan
   answer is collected from the real ChatGPT, Google AI Mode and Gemini apps
   (through Bright Data). Never claim Perplexity, Claude or Copilot until
   they are built, and never "official ChatGPT data". */

import { PLAN_PRICING, getPlan } from "./plans";

const FREE = getPlan("free");
const PRO = getPlan("pro");

export const CTA = {
  primary: "Scan free",
  primaryHref: "/scan",
  /* /report/demo was removed on 1 Oct (founder): visitors see the product
     on the site itself, and users go straight into the app after a scan. */
  secondary: "See how it works",
  secondaryHref: "/#how-it-works",
} as const;

/* Facts that may be printed anywhere. Update here, nowhere else. */
export const FACTS = {
  scanTime: "a few minutes",
  /* lib/plans.ts PLAN_PRICING: two plans, no discount, first scan free */
  price: `Pro $${PRO.price}/month, Growth $${PLAN_PRICING.growth.monthly}/month`,
  priceDetail: "First scan free, no card",
  fairUse: `${FREE.scansPerMonth} free scan, then ${PRO.scansPerMonth} scans a month on Pro`,
  /* lib/scan-setup.ts MAX_PROMPTS = 25 */
  questionsPerScan: "up to 25 buying questions",
  /* three AIs since 21 Dec: ChatGPT, Google AI Mode, Gemini (lib/brightdata.ts ENGINES) */
  engine: "the real ChatGPT, Google AI Mode and Gemini apps, collected live",
  engineShort: "Real answers from ChatGPT, Google AI Mode and Gemini",
  notMeasured: "Prominelle tracks ChatGPT, Google AI Mode and Gemini today. Perplexity, Claude and Copilot are not tracked yet.",
  lastReviewed: "30 December 2026",
} as const;

export type IconName =
  | "radar"
  | "sources"
  | "fix"
  | "check"
  | "tools"
  | "research"
  | "guide"
  | "method"
  | "changelog"
  | "compare"
  | "agency"
  | "report"
  | "docs";

export type NavItem = {
  label: string;
  href: string;
  /** 3–6 words, verb first. */
  desc: string;
  icon: IconName;
  badge?: string;
};

export const PRODUCT_NAV: NavItem[] = [
  { label: "Visibility", href: "/product/visibility", desc: "See who AI recommends", icon: "radar" },
  { label: "Sources", href: "/product/sources", desc: "Find the pages AI trusts", icon: "sources" },
  { label: "Improve", href: "/product/fix", desc: "Ship fixes and measure changes", icon: "fix" },
  { label: "Site check", href: "/tools/ai-crawler-check", desc: "Check AI crawlers can reach you", icon: "check", badge: "Free" },
];

export const RESOURCES_NAV: NavItem[] = [
  { label: "Free tools", href: "/tools", desc: "Checks and calculators, no signup", icon: "tools", badge: "Free" },
  { label: "ChatGPT Shortlists", href: "/shortlists", desc: "See which tools ChatGPT recommends", icon: "report" },
  { label: "Research", href: "/research", desc: "What our data shows, with limits", icon: "research" },
  { label: "Blog", href: "/blog", desc: "Research and how-tos on AI visibility", icon: "guide" },
  { label: "Docs", href: "/docs", desc: "How to use Prominelle", icon: "docs" },
  { label: "Method", href: "/method", desc: "How every answer is made", icon: "method" },
  { label: "Compare", href: "/compare", desc: "Honest side-by-side with rivals", icon: "compare" },
  { label: "Changelog", href: "/changelog", desc: "What we shipped, dated", icon: "changelog" },
];

export const TOP_NAV = [
  { label: "Pricing", href: "/pricing" },
] as const;

export const FOOTER_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Free scan", href: CTA.primaryHref },
      { label: "Visibility", href: "/product/visibility" },
      { label: "Sources", href: "/product/sources" },
      { label: "Improve", href: "/product/fix" },
      { label: "MCP for Claude and ChatGPT", href: "/product/mcp" },
      { label: "ChatGPT visibility checker", href: "/tools/chatgpt-visibility-checker" },
      { label: "ChatGPT rank tracker", href: "/chatgpt-rank-tracker" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Free tools",
    links: [
      { label: "AI crawler check", href: "/tools/ai-crawler-check" },
      { label: "robots.txt check", href: "/tools/robots-txt" },
      { label: "llms.txt checker", href: "/tools/llms-txt" },
      { label: "Schema generator", href: "/tools/schema-generator" },
      { label: "Buyer question finder", href: "/tools/buyer-question-finder" },
      { label: "Claude SEO skill", href: "/tools/claude-seo-skill" },
      { label: "AI visibility cost calculator", href: "/tools/ai-visibility-cost-calculator" },
      { label: "Payment fee calculator", href: "/tools/saas-payment-fee-calculator" },
      { label: "All tools", href: "/tools" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Docs", href: "/docs" },
      { label: "Research", href: "/research" },
      { label: "Sites ChatGPT cites", href: "/research/chatgpt-software-picks" },
      { label: "Who ChatGPT names first", href: "/research/chatgpt-first-pick" },
      { label: "ChatGPT Shortlists", href: "/shortlists" },
      { label: "Method", href: "/method" },
      { label: "Compare", href: "/compare" },
      { label: "Prominelle vs Peec AI", href: "/compare/peec" },
      { label: "Prominelle vs OtterlyAI", href: "/compare/otterly" },
      { label: "Prominelle vs Semrush", href: "/compare/semrush" },
      { label: "Prominelle vs Ahrefs", href: "/compare/ahrefs-brand-radar" },
      { label: "Prominelle vs Profound", href: "/compare/profound" },
      { label: "Prominelle vs AIclicks", href: "/compare/aiclicks" },
      { label: "All comparisons", href: "/compare#head-to-heads" },
      { label: "Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "AI facts", href: "/ai-facts" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Refunds", href: "/refund" },
    ],
  },
];

/* The one plain sentence about Prominelle for people and AI crawlers. */
export const ENTITY_LINE =
  "Prominelle (prominelle.com) is an AI visibility tool for SaaS, B2B products, web apps, and online businesses. It shows who ChatGPT, Google AI Mode and Gemini recommend, writes the fixes, and checks the same buyer questions after you ship them.";
