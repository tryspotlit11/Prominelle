import { CTA, ENTITY_LINE, FACTS } from "@/lib/site-data";
import { PLANS } from "@/lib/plans";

/* The plain facts about Spotlit, written once and read by two places:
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
    id: "who",
    title: "Who it is for",
    items: [
      "B2B SaaS companies that want ChatGPT to put them on buyers’ shortlists.",
      "Web app and mobile app companies, from seed stage to growth stage.",
      "The founder, head of marketing or growth lead who owns AI search. Not built for agencies.",
    ],
  },
  {
    id: "measures",
    title: "What it measures",
    items: [
      `For ${FACTS.questionsPerScan}: whether the answer names your brand, and in what place.`,
      "Every page each answer cites, grouped by site, and whether that page mentions you.",
      "Which competitors are named on the same questions, and how often.",
      "A 0–100 visibility score, and how it changes from scan to scan.",
      "How results move over time, from weekly re-checks of the same questions.",
      "Whether AI crawlers can reach your website (a free check).",
      "A weekly plan of fixes (This week), each drafted, with a before-and-after receipt from the same questions.",
    ],
    links: [{ label: "How every answer is made", href: "/method" }],
  },
  {
    id: "not",
    title: "What it does not measure",
    items: [
      FACTS.notMeasured,
      "It does not see real people's chats, prompt volumes, or app results per country.",
      "It does not measure traffic, leads or revenue from AI.",
    ],
  },
  {
    id: "pricing",
    title: "Pricing today",
    items: [
      `${FACTS.price}: ${FACTS.priceDetail.toLowerCase()}.`,
      ...(FREE_SCANS ? [`Fair use is ${FREE_SCANS} scans a month per account. Weekly re-checks count toward it.`] : []),
      "Pro is the one paid plan: more brands and scans, billed monthly through Polar, cancel any time.",
    ],
    links: [{ label: "Pricing", href: "/pricing" }],
  },
  {
    id: "try",
    title: "How to try it",
    items: [
      "Enter a website on the scan page. Reading the site and a first finding need no login.",
      `The full scan needs a free account and takes ${FACTS.scanTime}.`,
      "Four free tools need no sign-up: AI crawler check, robots.txt check, llms.txt generator, schema generator.",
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
  { label: "Method", href: "/method", desc: "How answers are made, what each number means, known limits" },
  { label: "Compare", href: "/compare", desc: "Dated side-by-side with five alternatives" },
  { label: "Changelog", href: "/changelog", desc: "What was shipped, by date" },
  { label: "Pricing", href: "/pricing", desc: "What it costs today" },
  { label: "Free tools", href: "/tools", desc: "Four checks, no sign-up" },
  { label: "Research", href: "/research", desc: "What our scan data shows, with limits" },
];
