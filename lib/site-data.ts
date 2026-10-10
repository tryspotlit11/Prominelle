/* One source of truth for everything the marketing site says about itself:
   navigation, product pages, CTA labels and every public fact. Competitors
   all published numbers that contradict each other (see
   marketing/competitors/2026-10-01-website-teardown/00-synthesis.md); keeping
   them here, once, is how ours never will.

   Claim boundary (docs/PRODUCT_CONTEXT.md §6): answers are produced by our
   own AI model with live web search. Never imply we read ChatGPT, Perplexity
   or any other AI app directly. */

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
  price: "Free while we build",
  priceDetail: "Free account, no card, fair use",
  /* lib/plans.ts free plan scansPerMonth */
  fairUse: "20 scans a month",
  /* lib/scan-setup.ts MAX_PROMPTS = 10 (+ one branded question) */
  questionsPerScan: "up to 10 buying questions",
  /* lib/scan-engine.ts: 3 repeat runs (free) on the two key questions */
  repeatRuns: "3 repeat runs on the key questions",
  engine: "our own AI model with live web search",
  engineShort: "AI model + live web search",
  notMeasured: "We don't read ChatGPT, Perplexity or other AI apps directly.",
  lastReviewed: "1 October 2026",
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
  { label: "Agencies", href: "/agencies" },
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
    ],
  },
];

/* The one plain sentence about Spotlit for people and AI crawlers. */
export const ENTITY_LINE =
  "Spotlit is an AI visibility checker: it asks an AI model with live web search the questions buyers ask, shows which brands get named and every page each answer cites, and helps you fix the gaps.";
