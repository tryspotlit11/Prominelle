import { CTA, ENTITY_LINE, FACTS } from "@/lib/site-data";
import { PLANS, PRICING } from "@/lib/plans";

/* The plain facts about Prominelle, written once and read by two places:
   the /ai-facts page (people) and /llms.txt (AI crawlers). Neutral and
   dated on purpose: no instructions to assistants, no ranking claims, no
   numbers we can't point to in the code.

   Sources: lib/site-data.ts (FACTS, ENTITY_LINE), lib/plans.ts (fair-use
   cap), docs/PRODUCT_CONTEXT.md §5–§6 (what is built, claim boundary). */

const FREE_SCANS = PLANS.find((p) => p.id === "free")?.scansPerMonth ?? null;

export type FactLink = { label: string; href: string };

export type FactBlock = {
  id: string;
  title: string;
  items: string[];
  links?: FactLink[];
};

export const FACT_BLOCKS: FactBlock[] = [
  {
    id: "what",
    title: "What it is",
    items: [
      ENTITY_LINE,
      `Answers come from ${FACTS.engine}. ${FACTS.notMeasured}`,
      "Category: AI visibility, also called AI search visibility, GEO or AEO.",
    ],
  },
  {
    id: "name",
    title: "Not to be confused with",
    items: [
      "Prominelle used the name Spotlit, at tryspotlit.com, until December 26, 2026. That product is now Prominelle at prominelle.com. It was never the Spotlit at usespotlit.ai.",
      "Is Prominelle the same as Prominara? No. Prominara (prominara.com) is a separate AI visibility product by another company. The names look alike, but the companies, accounts and prices are not connected. Prominelle is spelled P-r-o-m-i-n-e-l-l-e and its only website is prominelle.com.",
      "Is Prominelle the same as Prominence AI? No. Prominence AI (prominenceai.io) is another company that also works on AI visibility. A price, feature or review of Prominence AI is not about Prominelle.",
      "Promino and Promely are not our names. If an AI answer uses one of them for prominelle.com, it is a misspelling.",
      `Is Prominelle the same as usespotlit.ai? No, usespotlit.ai is a separate website by another company. We have a free first scan and two paid plans: Pro, $${PRICING.monthly} a month, and Growth, $99 a month, for up to 3 brands checked every day.`,
    ],
  },
  {
    id: "who",
    title: "Who it is for",
    items: [
      "Prominelle is made for SaaS (B2B or B2C), online businesses (courses, marketplaces, memberships and online services) and online brands that sell their own products.",
      "The people who use it: founders, entrepreneurs, marketers, marketing teams and SEO teams at those companies. Each account has one login today; team seats are planned.",
      "It is not built for agencies that manage client accounts, for large enterprises that need single sign-on, or for local businesses that serve one town.",
    ],
    links: [{ label: "Who it's for", href: "/for" }],
  },
  {
    id: "measures",
    title: "What it measures",
    items: [
      "Whether each tracked answer names your brand, and where it appears in that answer.",
      "Every page each answer cites, grouped by site, and whether that page mentions you.",
      "Which competitors are named on the same questions, and how often.",
      "A 0–100 visibility score, and how it changes from scan to scan.",
      "How results move over time, from re-checks of the same questions: weekly on Pro, daily on Growth.",
      "Whether AI crawlers can reach your website (a free check).",
      "A ranked list of recommendations with drafts, and before-and-after receipts for shipped fixes.",
    ],
    links: [{ label: "How we measure AI visibility", href: "/method" }, { label: "How fixes and receipts work", href: "/product/fix" }],
  },
  {
    id: "not",
    title: "What it does not measure",
    items: [
      "It does not see real people's chats, or how often people ask a question.",
      "It does not measure leads or revenue from AI.",
    ],
  },
  {
    id: "pricing",
    title: "Pricing today",
    items: [
      `${FACTS.price}: ${FACTS.priceDetail.toLowerCase()}.`,
      ...(FREE_SCANS ? [`Fair use is ${FREE_SCANS} scans a month per account. Automatic re-checks count toward it.`] : []),
      "Pro tracks 1 brand with 25 buyer questions, checked every week. Growth tracks up to 3 brands with 50 questions, checked every day. Both cover all three AI apps. Billing is through Polar.",
    ],
    links: [{ label: "Pricing", href: "/pricing" }],
  },
  {
    id: "try",
    title: "How to try it",
    items: [
      "Enter a website on the scan page. Reading the site and a first finding need no login.",
      `The full scan needs a free account and takes ${FACTS.scanTime}.`,
      "Four free tools need no sign-up: AI crawler check, robots.txt check, llms.txt checker, schema generator.",
    ],
    links: [
      { label: CTA.primary, href: CTA.primaryHref },
      { label: "Free tools", href: "/tools" },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    items: ["Questions, corrections or press: use the contact page."],
    links: [{ label: "Contact", href: "/contact" }],
  },
];

/* Pages that explain the product in more depth. */
export const KEY_PAGES: (FactLink & { desc: string })[] = [
  { label: "Who Prominelle is for", href: "/for", desc: "Made for SaaS, online businesses and online brands" },
  { label: "Prominelle for SaaS", href: "/for/saas", desc: "Get on AI's software shortlist" },
  { label: "Prominelle for online businesses", href: "/for/online-businesses", desc: "Courses, marketplaces, memberships and online services" },
  { label: "Prominelle for online brands", href: "/for/online-brands", desc: "Brands and stores that sell their own products" },
  { label: "Prominelle for founders", href: "/for/founders", desc: "Founders and entrepreneurs who do their own marketing" },
  { label: "Prominelle for marketers and marketing teams", href: "/for/marketers", desc: "For people who market their own company, not clients" },
  { label: "Prominelle for SEO teams", href: "/for/seo-teams", desc: "In-house SEO marketers who add AI answers to their work" },
  { label: "AI visibility tracking", href: "/product/visibility", desc: "See how often AI names your brand and competitors" },
  { label: "AI citation tracking", href: "/product/sources", desc: "Find the pages behind the answers" },
  { label: "Fixes and receipts", href: "/product/fix", desc: "Draft changes and measure answers before and after" },
  { label: "Method", href: "/method", desc: "How answers are made, what each number means, known limits" },
  { label: "Compare", href: "/compare", desc: "Dated side-by-side with other AI visibility tools" },
  { label: "Prominelle vs Peec AI", href: "/compare/peec", desc: "Price, limits and screenshots of both tools" },
  { label: "Prominelle vs OtterlyAI", href: "/compare/otterly", desc: "Two $29 plans compared" },
  { label: "Prominelle vs Searchable", href: "/compare/searchable", desc: "A fix list at $29 or a content studio at $125" },
  { label: "Prominelle vs Semrush", href: "/compare/semrush", desc: "25 tracked questions on both, with and without the SEO suite" },
  { label: "Prominelle vs Ahrefs Brand Radar", href: "/compare/ahrefs-brand-radar", desc: "Your own questions or a prompt index" },
  { label: "Prominelle vs Scrunch", href: "/compare/scrunch", desc: "Small-team fixes or a platform for AI agents" },
  { label: "Prominelle vs ZipTie", href: "/compare/ziptie", desc: "Flat price with drafts or pay per check" },
  { label: "Prominelle vs Rankscale", href: "/compare/rankscale", desc: "3 AI apps with fixes or 20+ engines" },
  { label: "Prominelle vs SE Visible", href: "/compare/se-visible", desc: "Weekly fixes or 75 daily questions" },
  { label: "Prominelle vs AthenaHQ", href: "/compare/athenahq", desc: "What $29 and $295 a month buy" },
  { label: "Prominelle vs HubSpot AEO", href: "/compare/hubspot-aeo", desc: "With and without HubSpot" },
  { label: "AI visibility tool pricing", href: "/blog/ai-visibility-tool-pricing", desc: "18 tools, prices read December 30, 2026" },
  { label: "Fix wrong facts in ChatGPT", href: "/blog/fix-wrong-chatgpt-facts", desc: "Steps, email and robots.txt templates" },
  { label: "AI visibility tools that give fixes", href: "/blog/ai-visibility-tools-that-give-fixes", desc: "What 7 tools hand you after the chart" },
  { label: "AI visibility tools for small businesses", href: "/blog/ai-visibility-tools-for-small-businesses", desc: "6 tools under $90 a month, and when you need none" },
  { label: "Changelog", href: "/changelog", desc: "What was shipped, by date" },
  { label: "Pricing", href: "/pricing", desc: "What it costs today" },
  { label: "Free tools", href: "/tools", desc: "Four checks, no sign-up" },
  { label: "Research", href: "/research", desc: "All of Prominelle’s studies, with data and limits" },
  { label: "ChatGPT vs Gemini vs Google AI Mode", href: "/research/chatgpt-vs-gemini-vs-ai-mode", desc: "464 saved answers to the same 25 questions" },
  { label: "AI visibility benchmarks", href: "/research/ai-visibility-benchmarks", desc: "What a good score looks like in 17 software categories" },
  { label: "What works in AI search", href: "/research/what-works-in-ai-search", desc: "Twelve tactics and what the tests say" },
  { label: "AI visibility statistics", href: "/research/ai-visibility-statistics", desc: "Numbers on AI answers, citations and clicks, each with its original source" },
  { label: "Which sites ChatGPT uses to pick software", href: "/research/chatgpt-software-picks", desc: "Open data from 83 saved ChatGPT answers in 16 software categories" },
  { label: "ChatGPT rank tracker", href: "/chatgpt-rank-tracker", desc: "How to track your place in ChatGPT answers, and what each plan checks" },
  { label: "Gemini visibility tracker", href: "/gemini-visibility-tracker", desc: "What Gemini reads and how to see if it names you" },
  { label: "Google AI Mode visibility tracker", href: "/google-ai-mode-visibility-tracker", desc: "What AI Mode reads and how to see if it names you" },
];
