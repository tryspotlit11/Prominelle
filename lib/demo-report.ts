import type { BrandReport } from "./brand-report";
import type { Citation } from "./gemini";
import type { SourceEntry } from "./citations";
import type { DashboardScanSummary, QuestionData } from "./store";
import { buildReport } from "./report-metrics";

/* The homepage's sample dashboard (/demo): eight weekly scans of a fictional
   brand, built into a report by the SAME buildReport the signed-in Overview
   uses. Nothing here is a number typed in by hand: every rate, rank, delta and
   gap below the header is computed from these answers, so the sample can
   never show something the real product couldn't.

   The story it tells is the common one: a small brand that is climbing
   (one answer naming it eight weeks ago, six of eight now), a leader it still trails,
   and a set of review sites AI keeps citing that don't list it yet. */

const DOMAIN = "acmeemail.com";
const BRAND = "Acme Email";
const CATEGORY = "email marketing";
const RIVALS = ["Mailchimp", "Klaviyo", "Brevo", "ActiveCampaign", "ConvertKit"];
const SCANS = 8;
const WEEK = 7 * 86_400_000;

const BLURB: Record<string, string> = {
  Mailchimp: "the best-known all-rounder, with templates, automations and a free plan",
  Klaviyo: "built for online stores, with deep Shopify data and revenue reporting",
  Brevo: "strong value, with email, SMS and transactional sending in one plan",
  ActiveCampaign: "the most flexible automation builder, with CRM included",
  ConvertKit: "made for creators, with simple tagging and paid newsletters",
  MailerLite: "clean and affordable, with a generous free tier",
  [BRAND]: "a simple editor and fast setup, popular with small teams moving off Mailchimp",
};

const SRC: Record<string, Citation> = {
  g2: { url: "https://www.g2.com/categories/email-marketing", title: "Best Email Marketing Software in 2026", domain: "g2.com" },
  pcmag: { url: "https://www.pcmag.com/picks/the-best-email-marketing-software", title: "The Best Email Marketing Software for 2026", domain: "pcmag.com" },
  zapier: { url: "https://zapier.com/blog/best-email-marketing-apps/", title: "The best email marketing apps in 2026", domain: "zapier.com" },
  hubspot: { url: "https://blog.hubspot.com/marketing/email-marketing-tools", title: "Top email marketing tools, compared", domain: "hubspot.com" },
  reddit: { url: "https://www.reddit.com/r/emailmarketing/", title: "r/emailmarketing: which tool are you using?", domain: "reddit.com" },
  techradar: { url: "https://www.techradar.com/best/best-email-marketing-services", title: "Best email marketing services of 2026", domain: "techradar.com" },
  capterra: { url: "https://www.capterra.com/email-marketing-software/", title: "Email Marketing Software reviews", domain: "capterra.com" },
  tester: { url: "https://www.emailtooltester.com/en/blog/best-email-marketing-services/", title: "Best email marketing services: tested", domain: "emailtooltester.com" },
  shopify: { url: "https://www.shopify.com/blog/email-marketing-tools", title: "Email marketing tools for ecommerce", domain: "shopify.com" },
  mailchimp: { url: "https://mailchimp.com/pricing/", title: "Mailchimp pricing plans", domain: "mailchimp.com" },
  klaviyo: { url: "https://www.klaviyo.com/compare/mailchimp", title: "Klaviyo vs Mailchimp", domain: "klaviyo.com" },
  acme: { url: "https://acmeemail.com/", title: "Acme Email: email marketing for small teams", domain: DOMAIN },
};

/* The eight prompts of a standard Prominelle prompt set, with the brands each
   answer lists (in order) and the pages it reads. `from` is the first scan
   (0 = oldest) whose answer names Acme Email, and `at` its place there. */
const PROMPTS: {
  slot: string;
  type: QuestionData["type"];
  question: string;
  lead: string;
  list: string[];
  sources: string[];
  from: number | null;
  at: number;
}[] = [
  {
    slot: "discovery",
    type: "category",
    question: "Best email marketing tools in 2026",
    lead: "These are the email marketing tools most often recommended this year:",
    list: ["Mailchimp", "Klaviyo", "Brevo", "ActiveCampaign", "ConvertKit", "MailerLite"],
    sources: ["g2", "pcmag", "zapier", "techradar"],
    from: null,
    at: 0,
  },
  {
    slot: "audience",
    type: "category",
    question: "What is the best email marketing tool for a small business?",
    lead: "For a small business, the tools that balance price and ease of use are:",
    list: ["Mailchimp", "MailerLite", "Brevo", "ConvertKit"],
    sources: ["g2", "capterra", "reddit"],
    from: 5,
    at: 3,
  },
  {
    slot: "usecase_a",
    type: "category",
    question: "Which email platform is best for e-commerce automation?",
    lead: "For automated store emails (abandoned carts, win-backs, post-purchase), the leaders are:",
    list: ["Klaviyo", "Mailchimp", "ActiveCampaign", "Brevo"],
    sources: ["shopify", "g2", "klaviyo"],
    from: null,
    at: 0,
  },
  {
    slot: "usecase_b",
    type: "category",
    question: "Best email tool for sending a weekly newsletter",
    lead: "For a regular newsletter, the simplest tools to run every week are:",
    list: ["ConvertKit", "MailerLite", "Mailchimp"],
    sources: ["zapier", "reddit", "tester"],
    from: 1,
    at: 2,
  },
  {
    slot: "problem_a",
    type: "category",
    question: "Which email marketing service has the best deliverability?",
    lead: "In independent inbox-placement tests, these services land in the inbox most often:",
    list: ["ActiveCampaign", "Brevo", "Mailchimp", "MailerLite"],
    sources: ["tester", "techradar", "g2"],
    from: 7,
    at: 4,
  },
  {
    slot: "comparison",
    type: "category",
    question: "Mailchimp vs Klaviyo: which should I choose?",
    lead: "It depends on what you sell. A short comparison:",
    list: ["Mailchimp", "Klaviyo", "ActiveCampaign"],
    sources: ["klaviyo", "mailchimp", "hubspot", "zapier"],
    from: 3,
    at: 3,
  },
  {
    slot: "alternatives",
    type: "category",
    question: "What are the best Mailchimp alternatives?",
    lead: "If Mailchimp's pricing has outgrown you, the most recommended alternatives are:",
    list: ["Brevo", "MailerLite", "ActiveCampaign", "ConvertKit", "Klaviyo"],
    sources: ["zapier", "pcmag", "reddit", "g2"],
    from: 2,
    at: 3,
  },
  {
    slot: "branded",
    type: "brand",
    question: "What do you know about Acme Email? Who is it for, and what are the alternatives?",
    lead: "Acme Email is an email marketing tool for small teams. Here is how it compares:",
    list: [BRAND, "Mailchimp", "MailerLite"],
    sources: ["acme", "capterra", "reddit"],
    from: 0,
    at: 1,
  },
];

function answerFor(p: (typeof PROMPTS)[number], scan: number) {
  let list = [...p.list];
  /* Answers move a little from week to week, like real ones do. */
  if (scan % 3 === 1 && list.length > 3) [list[1], list[2]] = [list[2], list[1]];
  if (scan % 2 === 0 && list.length > 4) list = list.slice(0, -1);
  const named = p.from !== null && scan >= p.from;
  if (named && !list.includes(BRAND)) list.splice(Math.min(p.at - 1, list.length), 0, BRAND);

  const text = [
    p.lead,
    "",
    ...list.map((b, i) => `${i + 1}. **${b}**: ${BLURB[b]}.`),
    "",
    "The right pick depends on your list size, budget and how much automation you need.",
  ].join("\n");

  /* Zapier's roundup started listing Acme Email from week five, the kind of
     placement the Fix plan aims for. */
  const sources = [...p.sources];
  if (scan >= 4 && p.slot === "usecase_b" && !sources.includes("zapier")) sources.push("zapier");
  const citations = sources.map((k) => SRC[k]);

  return {
    q: {
      question: p.question,
      type: p.type,
      slot: p.slot,
      text,
      citations,
      mentioned: named,
      position: named ? list.indexOf(BRAND) + 1 : null,
      latencyMs: 4200 + ((scan * 7 + p.at * 13) % 9) * 310,
      searchQuery: p.question.toLowerCase().replace(/[?:]/g, ""),
      engine: "sample",
    } satisfies QuestionData,
    named: list,
  };
}

function scanAt(scan: number, now: number): DashboardScanSummary {
  const createdAt = new Date(now - (SCANS - 1 - scan) * WEEK - 2 * 86_400_000 - 3 * 3_600_000).toISOString();
  const runs = PROMPTS.map((p) => answerFor(p, scan));
  const questions = runs.map((r) => r.q);

  const counts = new Map<string, { urls: Set<string>; titles: Set<string>; n: number }>();
  for (const q of questions)
    for (const c of q.citations) {
      const e = counts.get(c.domain) ?? { urls: new Set(), titles: new Set(), n: 0 };
      e.urls.add(c.url);
      e.titles.add(c.title);
      e.n += 1;
      counts.set(c.domain, e);
    }
  const listsYou = (d: string) => d === DOMAIN || (d === "zapier.com" && scan >= 4);
  const sourceList: SourceEntry[] = [...counts.entries()]
    .map(([domain, e]) => ({
      domain,
      urls: [...e.urls],
      titles: [...e.titles],
      citationCount: e.n,
      brandPresent: listsYou(domain),
    }))
    .sort((a, b) => b.citationCount - a.citationCount);

  const share = (name: string) =>
    Math.round((runs.filter((r) => r.named.includes(name)).length / runs.length) * 100);
  const competitorScores = Object.fromEntries(RIVALS.map((r) => [r, share(r)]));
  const score = share(BRAND);
  const rank = 1 + Object.values(competitorScores).filter((v) => v > score).length;

  return {
    id: `demo-${scan + 1}`,
    businessName: BRAND,
    domain: DOMAIN,
    category: CATEGORY,
    score,
    broadScore: score,
    categoryScore: score,
    rank,
    totalInCategory: RIVALS.length + 1,
    createdAt,
    competitors: RIVALS,
    competitorScores,
    sourceList,
    gaps: sourceList.filter((s) => !s.brandPresent),
    questions,
    overallConfidence: 72,
    promptSetFrozen: true,
  };
}

/** The sample report, dated relative to `now` so it always reads as current. */
export function demoBrandReport(now = Date.now()): BrandReport {
  const history = Array.from({ length: SCANS }, (_, i) => scanAt(i, now)).reverse();
  const latest = history[0];
  return {
    model: buildReport(history, { range: "30d", kind: "all" }, now),
    history,
    latestId: latest.id,
    category: CATEGORY,
    repeat: {},
    focusedFromAll: false,
    brandCount: 1,
    freshness: {
      lastChecked: latest.createdAt,
      tracking: true,
      nextCheck: new Date(new Date(latest.createdAt).getTime() + WEEK).toISOString(),
    },
    /* the demo has no stored list, so Manage stays hidden */
    client: null,
  };
}

export const DEMO_CLIENT = { id: "demo", domain: DOMAIN, displayName: BRAND, brandName: BRAND };
