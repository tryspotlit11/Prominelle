/* One source of truth for everything the marketing site says about itself:
   navigation, product pages, CTA labels and every public fact. Competitors
   all published numbers that contradict each other (see
   marketing/competitors/2026-10-01-website-teardown/00-synthesis.md); keeping
   them here, once, is how ours never will.

   Claim boundary (docs/PRODUCT_CONTEXT.md §6, updated 11 Oct): every scan
   answer is collected from the real ChatGPT app (through Bright Data). Say
   "ChatGPT" — never Perplexity, Gemini or Google AI until they are built,
   and never "official ChatGPT data". */

import { PRICING, getPlan } from "./plans";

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
  scanTime: "about 2 minutes",
  /* lib/plans.ts PRICING — launch pricing (24 Oct): one plan, founding
     price for the first 100 customers, first scan free */
  price: `Pro ${PRO.price}/month, ${PRICING.founding.monthly} founding price for the first ${PRICING.founding.spots}`,
  priceDetail: "First scan free, no card",
  fairUse: `${FREE.scansPerMonth} free scan, then ${PRO.scansPerMonth} scans a month on Pro`,
  /* lib/scan-setup.ts MAX_PROMPTS = 25 */
  questionsPerScan: "25 buying questions",
  /* lib/scan-jobs.ts: one live answer per question, no repeats */
  repeatRuns: "one live ChatGPT answer per question",
  engine: "the real ChatGPT app, collected live",
  engineShort: "Real ChatGPT answers",
  notMeasured: "Today we track ChatGPT. Perplexity, Gemini and Google AI come next.",
  lastReviewed: "11 October 2026",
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
  { label: "Visibility", href: "/product/visibility", desc: "See who AI recommends, and why", icon: "radar" },
  { label: "Sources", href: "/product/sources", desc: "Find the pages AI trusts", icon: "sources" },
  { label: "Fix & Prove", href: "/product/fix", desc: "Fix gaps, then prove it worked", icon: "fix" },
  { label: "Site check", href: "/tools/ai-crawler-check", desc: "Check AI crawlers can reach you", icon: "check", badge: "Free" },
  /* Moved out of the top bar on 24 Oct (founder): small brands come first,
     agencies later, so the page stays reachable but not headline. */
  { label: "For agencies", href: "/agencies", desc: "Track every client in one place", icon: "agency" },
];

export const RESOURCES_NAV: NavItem[] = [
  { label: "Free tools", href: "/tools", desc: "Four checks, no signup", icon: "tools", badge: "Free" },
  { label: "Research", href: "/research", desc: "What our data shows, with limits", icon: "research" },
  { label: "Blog", href: "/blog", desc: "Research and how-tos on AI visibility", icon: "guide" },
  { label: "Docs", href: "/docs", desc: "How to use Spotlit", icon: "docs" },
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
      { label: "Fix & Prove", href: "/product/fix" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Free tools",
    links: [
      { label: "AI crawler check", href: "/tools/ai-crawler-check" },
      { label: "robots.txt check", href: "/tools/robots-txt" },
      { label: "llms.txt generator", href: "/tools/llms-txt" },
      { label: "Schema generator", href: "/tools/schema-generator" },
      { label: "All tools", href: "/tools" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Docs", href: "/docs" },
      { label: "Research", href: "/research" },
      { label: "Method", href: "/method" },
      { label: "Compare", href: "/compare" },
      { label: "Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "For agencies", href: "/agencies" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "AI facts", href: "/ai-facts" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Refunds", href: "/refund" },
    ],
  },
];

/* The one plain sentence about Spotlit for people and AI crawlers. */
export const ENTITY_LINE =
  "Spotlit is an AI visibility checker: it asks an AI model with live web search the questions buyers ask, shows which brands get named and every page each answer cites, and helps you fix the gaps.";
