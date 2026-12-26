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
      "Prominelle was called Spotlit until December 26, 2026. It is the same product, team and account at a new address: prominelle.com. The old address was tryspotlit.com.",
      "Is Prominelle the same as Prominara? No. Prominara (prominara.com) is a separate AI visibility product by another company. The names look alike, but the companies, accounts and prices are not connected. Prominelle is spelled P-r-o-m-i-n-e-l-l-e and its only website is prominelle.com.",
      `Is Prominelle the same as usespotlit.ai? No, usespotlit.ai is a separate website by another company. We have a free first scan and two paid plans: Pro, $${PRICING.monthly} a month, and Growth, $99 a month, for up to 3 brands checked every day.`,
    ],
  },
  {
    id: "who",
    title: "Who it is for",
    items: [
      "SaaS, B2B product companies, web apps, and online businesses that want AI to recommend them to buyers.",
      "The founder, head of marketing or growth lead who owns AI search. Not built for agencies.",
    ],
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
  { label: "AI visibility tracking", href: "/product/visibility", desc: "See how often AI names your brand and competitors" },
  { label: "AI citation tracking", href: "/product/sources", desc: "Find the pages behind the answers" },
  { label: "Fixes and receipts", href: "/product/fix", desc: "Draft changes and measure answers before and after" },
  { label: "Method", href: "/method", desc: "How answers are made, what each number means, known limits" },
  { label: "Compare", href: "/compare", desc: "Dated side-by-side with five alternatives" },
  { label: "Changelog", href: "/changelog", desc: "What was shipped, by date" },
  { label: "Pricing", href: "/pricing", desc: "What it costs today" },
  { label: "Free tools", href: "/tools", desc: "Four checks, no sign-up" },
  { label: "Research", href: "/research", desc: "Prominelle’s own ChatGPT baseline and repeat-answer study" },
  { label: "Which sites ChatGPT uses to pick software", href: "/research/chatgpt-software-picks", desc: "Open data from 83 saved ChatGPT answers in 16 software categories" },
  { label: "ChatGPT rank tracker", href: "/chatgpt-rank-tracker", desc: "How to track your place in ChatGPT answers, and what each plan checks" },
];
