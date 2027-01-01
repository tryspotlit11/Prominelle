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
  lastReviewed: "31 December 2026",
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
  | "docs"
  | "pen";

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
  { label: "Improve", href: "/product/fix", desc: "Know what to do next, with drafts", icon: "fix" },
  { label: "Content", href: "/product/content", desc: "Write pages AI can use", icon: "pen" },
  { label: "ChatGPT checker", href: "/tools/chatgpt-visibility-checker", desc: "See if ChatGPT names you", icon: "check", badge: "Free" },
];

/* Who it is for (founder, 31 Dec 2026). Words of each page: lib/audiences.ts.
   Kept here in short, so the header does not ship those pages' text. */
export const FOR_BUSINESS_NAV: NavItem[] = [
  { label: "SaaS", href: "/for/saas", desc: "Get on AI's software shortlist", icon: "radar" },
  { label: "Online businesses", href: "/for/online-businesses", desc: "Courses, marketplaces and services", icon: "sources" },
  { label: "Online brands", href: "/for/online-brands", desc: "Brands selling their own products", icon: "report" },
];

export const FOR_ROLE_NAV: NavItem[] = [
  { label: "Founders", href: "/for/founders", desc: "Know the next fix, skip the charts", icon: "fix" },
  { label: "Marketers and marketing teams", href: "/for/marketers", desc: "This week's plan, then proof of what changed", icon: "research" },
  { label: "SEO teams", href: "/for/seo-teams", desc: "See the pages behind AI answers", icon: "check" },
];

/* The Product menu. "Who it's for" is its own header menu, never a part of
   this one (founder, 2 Jan 2027). */
export const PRODUCT_MENU: NavItem[] = [
  ...PRODUCT_NAV.filter((p) => p.href.startsWith("/product/")),
  { label: "MCP", href: "/product/mcp", desc: "Use it inside Claude and ChatGPT", icon: "docs" },
];

/* Free tools have no header menu of their own (founder, 2 Jan 2027): one link
   to the hub and one to the checker sit here; /tools lists every tool. */
export const RESOURCES_NAV: NavItem[] = [
  { label: "Blog", href: "/blog", desc: "How-tos on AI visibility", icon: "guide" },
  { label: "ChatGPT Shortlists", href: "/shortlists", desc: "See which tools ChatGPT recommends", icon: "report" },
  { label: "Research", href: "/research", desc: "What our data shows, with limits", icon: "research" },
  { label: "Free tools", href: "/tools", desc: "Every free tool on one page", icon: "tools" },
  { label: "ChatGPT visibility checker", href: "/tools/chatgpt-visibility-checker", desc: "See if ChatGPT names you", icon: "check", badge: "Free" },
  { label: "Compare and alternatives", href: "/compare", desc: "Every comparison on one page", icon: "compare" },
  { label: "Docs", href: "/docs", desc: "How to use Prominelle", icon: "docs" },
  { label: "Changelog", href: "/changelog", desc: "What we shipped, dated", icon: "changelog" },
];

export const TOP_NAV = [
  { label: "Pricing", href: "/pricing" },
] as const;

/* Short on purpose (founder, 2 Jan 2027, after the five-site footer study):
   one link per group of pages. Each hub page lists its own branches, so a new
   tool, comparison or study goes on its hub and never in here. */
export const FOOTER_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Free scan", href: CTA.primaryHref },
      { label: "Visibility", href: "/product/visibility" },
      { label: "Sources", href: "/product/sources" },
      { label: "Improve", href: "/product/fix" },
      { label: "Content", href: "/product/content" },
      { label: "MCP", href: "/product/mcp" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Free tools", href: "/tools" },
      { label: "Compare and alternatives", href: "/compare" },
      { label: "Blog", href: "/blog" },
      { label: "ChatGPT Shortlists", href: "/shortlists" },
      { label: "Research", href: "/research" },
      { label: "Docs", href: "/docs" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Who it's for", href: "/for" },
      { label: "Contact", href: "/contact" },
      { label: "Changelog", href: "/changelog" },
      { label: "AI facts", href: "/ai-facts" },
    ],
  },
];

export const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Refunds", href: "/refund" },
] as const;

/* The one plain sentence about Prominelle for people and AI crawlers.
   Locked 31 Dec 2026: "SaaS, online businesses and online brands", in this
   order, everywhere. AI learns a new name from the same words repeated.
   The second sentence is the difference (founder, 2 Jan 2027): own brand, not
   agencies; the next fix drafted; the same questions asked again. */
export const ENTITY_LINE =
  "Prominelle (prominelle.com) is an AI visibility tool made for SaaS, online businesses and online brands. It is for founders, marketers and marketing teams growing their own brand, not for agencies. It shows who ChatGPT, Google AI Mode and Gemini recommend instead of you, drafts the next fix, and asks the same buyer questions again to show if it worked.";
