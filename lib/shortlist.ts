/* ChatGPT Shortlist: public pages that show which brands the real ChatGPT
   app named for one buyer question, asked several times on a set date.
   The numbers come from scripts/chatgpt-panel.ts (Bright Data's ChatGPT
   scraper, logged out, US) and are turned into lib/shortlist-data.json by
   scripts/shortlist-build.ts. Nothing here is estimated: a brand's count is
   how many of the answers named it.

   Why these pages exist (SEO_CONTEXT §3, v3, 16 Dec 2026): "best X for Y"
   searches have Google demand, and an answer page with dated, repeated
   ChatGPT runs is data nobody else publishes per question. Each page is
   refreshed monthly with new runs; a page whose data is older than 45 days
   says so. */

import data from "@/lib/shortlist-data.json";

export interface ShortlistBrand {
  name: string;
  /** answers that named it */
  named: number;
  /** mean position in the answers that named it (1 = first) */
  avgPosition: number;
}

export interface ShortlistSource {
  domain: string;
  /** answers that cited a page on this domain */
  cited: number;
  /** one example page */
  url: string;
  /** the site of a brand on the list, not a third-party page */
  own: boolean;
}

export interface ShortlistPage {
  slug: string;
  question: string;
  /** short noun phrase for titles: "CRM for startups" */
  topic: string;
  /** one line on who asks this */
  intro: string;
  country: string;
  collectedAt: string;
  /** answers that came back */
  answers: number;
  /** answers asked for */
  asked: number;
  /** answers in which ChatGPT searched the web */
  searched: number;
  brands: ShortlistBrand[];
  sources: ShortlistSource[];
  /** searches ChatGPT ran, most common first */
  searches: string[];
}

export const SHORTLIST = data as ShortlistPage[];

export function shortlistBySlug(slug: string): ShortlistPage | undefined {
  return SHORTLIST.find((p) => p.slug === slug);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
}

/** Older than 45 days: the page says the data is due a refresh. */
export function isStale(iso: string, now = Date.now()): boolean {
  return now - new Date(iso).getTime() > 45 * 24 * 60 * 60 * 1000;
}
