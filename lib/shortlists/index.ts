/* ChatGPT Shortlists: one public page per SaaS buyer question, built from
   real ChatGPT answers (Bright Data scraper, same as Prominelle scans: US,
   logged out, ChatGPT decides whether to search).

   - questions.json: the questions (slug, category, question).
   - runs/<slug>.json: what ChatGPT answered, written by
     scripts/shortlist-run.mjs. Never edited by hand.
   - CHECKED: the brands each answer named, in its order, read by a person
     from the answer text. Pages only show runs that have been checked.

   We report "named in X of N answers", never a rank: ChatGPT's lists change
   from run to run, so one position means little. */

import QUESTIONS from "./questions.json";
import { CHECKED } from "./checked";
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

const RAW: RawFile[] = [aiVisibility, crm, helpDesk, analytics, email, billing, onboarding, feedback, affiliate, seo] as RawFile[];

export interface ShortlistRun {
  run: number;
  at: string;
  webSearch: boolean | null;
  searches: string[];
  /** pages ChatGPT showed as sources, or the pages its search read */
  pages: Page[];
  named: string[];
  answer: string;
}

export interface BrandCount {
  name: string;
  runs: number;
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
  runs: ShortlistRun[];
  brands: BrandCount[];
  domains: DomainCount[];
  searches: string[];
  /** a short disclosure for pages where Prominelle is in the category */
  note?: string;
  /** Buyer questions answered by us, labelled as ours, apart from ChatGPT's data. */
  faq?: { q: string; a: string }[];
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

function build(q: (typeof QUESTIONS)[number]): Shortlist | null {
  const raw = RAW.find((r) => r.slug === q.slug);
  const checked = CHECKED[q.slug];
  if (!raw || !checked) return null;
  const runs: ShortlistRun[] = raw.runs
    .filter((r) => checked.runs[r.run])
    .map((r) => ({
      run: r.run,
      at: r.at,
      webSearch: r.webSearch,
      searches: r.searches,
      pages: thirdParty(r),
      named: checked.runs[r.run],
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
    .map(([name, n]) => ({ name, runs: n }))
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
    runs,
    brands,
    domains,
    searches: [...new Set(runs.flatMap((r) => r.searches))],
    note: checked.note,
    faq: checked.faq,
  };
}

export const SHORTLISTS: Shortlist[] = QUESTIONS.map(build).filter((s): s is Shortlist => s !== null);

export function getShortlist(slug: string): Shortlist | undefined {
  return SHORTLISTS.find((s) => s.slug === slug);
}
