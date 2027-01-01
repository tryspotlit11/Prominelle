/* ChatGPT Shortlists: one public page per SaaS buyer question, built from
   real ChatGPT answers (Bright Data scraper, same as Prominelle scans: US,
   logged out, ChatGPT decides whether to search).

   - questions.json: the questions (slug, category, question).
   - runs/<slug>.json: what ChatGPT answered, written by
     scripts/shortlist-run.mjs. Never edited by hand.
   - CHECKED: the brands each answer named, in its order, read from the
     answer text. Pages only show runs that have been checked.
   - GUIDES: who each tool suits, picks by situation, "X vs Y" and FAQ, all
     restated from the same answers. A topic goes live only with a guide.

   We report "named in X of N answers", never a rank: ChatGPT's lists change
   from run to run, so one position means little. */

import QUESTIONS from "./questions.json";
import { CHECKED } from "./checked";
import { FROM, NEXT, OWN_FAQ, PRICES, PRICES_CHECKED } from "./extras";
import { GUIDES, type Guide } from "./guides";
import aiVisibility from "./runs/best-ai-visibility-tools-for-saas.json";
import crm from "./runs/best-crm-for-startups.json";
import helpDesk from "./runs/best-help-desk-software-for-saas.json";
import analytics from "./runs/best-product-analytics-tools-for-saas.json";
import email from "./runs/best-email-marketing-software-for-saas.json";
import billing from "./runs/best-subscription-billing-software-for-saas.json";
import onboarding from "./runs/best-user-onboarding-software-for-saas.json";
import feedback from "./runs/best-feature-request-tools.json";
import affiliate from "./runs/best-affiliate-software-for-saas.json";
import seo from "./runs/best-seo-tools-for-saas.json";
import aiCoding from "./runs/best-ai-coding-tools.json";
import aiNotes from "./runs/best-ai-note-taker-for-meetings.json";
import aiSupport from "./runs/best-ai-customer-support-software.json";
import aiWebsite from "./runs/best-ai-website-builder.json";
import projects from "./runs/best-project-management-software-for-small-teams.json";
import ecommerce from "./runs/best-ecommerce-platform-for-small-business.json";
import merchant from "./runs/best-merchant-of-record-for-saas.json";

type Page = { url: string; title: string };
type RawRun = {
  run: number;
  snapshot: string;
  at: string;
  country: string;
  webSearch: boolean | null;
  searches: string[];
  citations: Page[];
  searchSources: Page[];
  answer: string;
};
type RawFile = { slug: string; question: string; runs: RawRun[] };

const RAW: RawFile[] = [
  aiVisibility, crm, helpDesk, analytics, email, billing, onboarding, feedback, affiliate, seo,
  aiCoding, aiNotes, aiSupport, aiWebsite, projects, ecommerce, merchant,
] as RawFile[];

export interface ShortlistRun {
  run: number;
  at: string;
  webSearch: boolean | null;
  searches: string[];
  /** pages ChatGPT showed as sources, or the pages its search read */
  pages: Page[];
  named: string[];
  /** named tools whose own website was also linked in the answer or read by its search */
  ownSite: string[];
  answer: string;
}

export interface BrandCount {
  name: string;
  runs: number;
  domain: string;
  /** who ChatGPT says it suits; empty when it did not say */
  bestFor: string;
}

export interface DomainCount {
  domain: string;
  runs: number;
  pages: Page[];
}

export interface Shortlist {
  slug: string;
  /** "Best CRM for startups" */
  topic: string;
  category: string;
  /** "a CRM", for the sentence a missing brand should write */
  kind: string;
  question: string;
  /** ISO date of the latest run shown */
  updated: string;
  /** ISO date the page last changed: the latest run or price check */
  modified: string;
  runs: ShortlistRun[];
  brands: BrandCount[];
  domains: DomainCount[];
  searches: string[];
  /** a short disclosure for pages where Prominelle is in the category */
  note?: string;
  /** who each tool suits, picks, "X vs Y" and FAQ, restated from the answers */
  guide: Guide;
  /** Buyer questions answered by us, labelled as ours, apart from ChatGPT's data. */
  faq?: { q: string; a: string }[];
  /** short published prices for the most named tools, in that order */
  from?: { checked: string; prices: { name: string; price: string }[] };
  /** the next pages worth reading */
  next: [href: string, label: string][];
}

/* The three most named tools whose price we could read. */
function fromPrices(slug: string, brands: BrandCount[]): Shortlist["from"] {
  const own = PRICES[slug];
  const short = own
    ? { checked: own.checked ?? PRICES_CHECKED, prices: Object.fromEntries(own.rows.flatMap((r) => (r.from ? [[r.label, r.from]] : []))) as Record<string, string> }
    : FROM[slug];
  if (!short) return undefined;
  const prices = brands.filter((b) => short.prices[b.name]).slice(0, 4).map((b) => ({ name: b.name, price: short.prices[b.name] }));
  return prices.length ? { checked: short.checked, prices } : undefined;
}

const domainOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

const stripUtm = (u: string) => {
  try {
    const x = new URL(u);
    for (const k of [...x.searchParams.keys()]) if (k.startsWith("utm_")) x.searchParams.delete(k);
    return x.toString();
  } catch {
    return u;
  }
};

/* ChatGPT's citation list mixes two things: the brands' own sites (the
   "HubSpot website" buttons inside the answer) and the third-party pages it
   drew on ("Best CRM for startups 2026"). Only the second kind tells a
   missing brand where to get listed, so links that appear inside the answer
   text are left out. Checked 16 Dec on the CRM answers. */
function thirdParty(r: RawRun): Page[] {
  const inAnswer = new Set([...r.answer.matchAll(/\]\((https?:[^)\s]+)\)/g)].map((m) => stripUtm(m[1])));
  const inAnswerDomains = new Set([...inAnswer].map(domainOf));
  const pick = (list: Page[]) => list.filter((p) => !inAnswer.has(p.url) && !inAnswerDomains.has(domainOf(p.url)));
  const cited = pick(r.citations);
  return cited.length ? cited : pick(r.searchSources);
}

/** Every website the answer linked, cited or found: the tools' own sites included. */
function allHosts(r: RawRun): string[] {
  const inAnswer = [...r.answer.matchAll(/\]\((https?:[^)\s]+)\)/g)].map((m) => m[1]);
  return [...new Set([...inAnswer, ...r.citations.map((p) => p.url), ...r.searchSources.map((p) => p.url)].map(domainOf))];
}

function build(q: (typeof QUESTIONS)[number]): Shortlist | null {
  const raw = RAW.find((r) => r.slug === q.slug);
  const checked = CHECKED[q.slug];
  const base = GUIDES[q.slug];
  if (!raw || !checked || !base) return null;
  const prices = PRICES[q.slug];
  /* our own price check joins the facts written in guides.ts */
  const guide: Guide = prices
    ? { ...base, facts: [{ id: "prices", title: "Prices compared", checked: prices.checked ?? PRICES_CHECKED, text: prices.text, rows: prices.rows }, ...(base.facts ?? [])] }
    : base;
  const runs: ShortlistRun[] = raw.runs
    .filter((r) => checked.runs[r.run])
    .map((r) => ({
      run: r.run,
      at: r.at,
      webSearch: r.webSearch,
      searches: r.searches,
      pages: thirdParty(r),
      named: checked.runs[r.run],
      ownSite: checked.runs[r.run].filter((name) => {
        const own = guide.tools[name]?.[0];
        return Boolean(own) && allHosts(r).some((h) => h === own || h.endsWith(`.${own}`));
      }),
      answer: r.answer,
    }));
  if (runs.length === 0) return null;

  const brandRuns = new Map<string, number>();
  const order = new Map<string, number>();
  runs.forEach((r) =>
    r.named.forEach((b, i) => {
      brandRuns.set(b, (brandRuns.get(b) ?? 0) + 1);
      order.set(b, Math.min(order.get(b) ?? 99, i));
    }),
  );
  const brands = [...brandRuns.entries()]
    .map(([name, n]) => ({ name, runs: n, domain: guide.tools[name]?.[0] ?? "", bestFor: guide.tools[name]?.[1] ?? "" }))
    .sort((a, b) => b.runs - a.runs || (order.get(a.name) ?? 99) - (order.get(b.name) ?? 99));

  const byDomain = new Map<string, { runs: Set<number>; pages: Map<string, Page> }>();
  for (const r of runs) {
    for (const p of r.pages) {
      const d = domainOf(p.url);
      if (!d) continue;
      const e = byDomain.get(d) ?? { runs: new Set<number>(), pages: new Map<string, Page>() };
      e.runs.add(r.run);
      e.pages.set(p.url, p);
      byDomain.set(d, e);
    }
  }
  const domains = [...byDomain.entries()]
    .map(([domain, e]) => ({ domain, runs: e.runs.size, pages: [...e.pages.values()] }))
    .sort((a, b) => b.runs - a.runs || b.pages.length - a.pages.length || a.domain.localeCompare(b.domain));

  const updated = runs.map((r) => r.at.slice(0, 10)).sort().at(-1)!;
  return {
    slug: q.slug,
    topic: q.topic,
    category: q.category,
    kind: q.kind,
    question: q.question,
    updated,
    modified: [updated, ...(guide.facts ?? []).map((f) => f.checked)].sort().at(-1)!,
    runs,
    brands,
    domains,
    searches: [...new Set(runs.flatMap((r) => r.searches))],
    note: checked.note,
    guide,
    faq: checked.faq ?? OWN_FAQ[q.slug],
    from: fromPrices(q.slug, brands),
    next: NEXT[q.slug] ?? [],
  };
}

export const SHORTLISTS: Shortlist[] = QUESTIONS.map(build).filter((s): s is Shortlist => s !== null);

export function getShortlist(slug: string): Shortlist | undefined {
  return SHORTLISTS.find((s) => s.slug === slug);
}

/** "hubspot-vs-attio", the anchor of one comparison on a topic page */
export const vsId = (a: string, b: string) =>
  `${a} vs ${b}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** "December 16, 2026" */
export const longDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** What all the published answers show together, for the hub page. */
export function shortlistStats() {
  const answers = SHORTLISTS.flatMap((s) => s.runs);
  const brands = SHORTLISTS.flatMap((s) => s.brands.map((b) => ({ ...b, of: s.runs.length })));
  const topThree = SHORTLISTS.flatMap((s) => s.brands.slice(0, 3).map((b) => b.runs === s.runs.length));
  return {
    topics: SHORTLISTS.length,
    answers: answers.length,
    /** tools named in a typical answer */
    perAnswer: Math.round(answers.reduce((n, r) => n + r.named.length, 0) / answers.length),
    /** % of tools that were in every answer to their question */
    steady: Math.round((brands.filter((b) => b.runs === b.of).length / brands.length) * 100),
    topThreeSteady: Math.round((topThree.filter(Boolean).length / topThree.length) * 100),
    latest: SHORTLISTS.map((s) => s.updated).sort().at(-1)!,
  };
}
