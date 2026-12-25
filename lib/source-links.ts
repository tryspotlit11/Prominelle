/* ── Which page did the AI really read? ───────────────────────────────
   Google AI Mode often names a source by its site only ("reddit.com/")
   plus the page's title. ChatGPT and Gemini usually give the full link.
   So a site-only source takes the full link of a page on the same site
   with the same title, when another answer in the brand's scans has one.
   Nothing is guessed: with no match the source stays as it was. */

import type { Citation } from "./gemini";

export function isSiteRoot(url: string): boolean {
  try {
    const u = new URL(url);
    return (u.pathname === "/" || u.pathname === "") && !u.search;
  } catch {
    return false;
  }
}

/** Titles come cut ("How to track brand …") and with the site's name on the end. */
export function titleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/\s*(\.\.\.|…)\s*(?=$|[-|–:])/g, " ")
    .replace(/\s+[-|–:]\s+[^-|–:]{2,30}$/, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const MIN_TITLE = 20;
const site = (d: string) => d.toLowerCase().replace(/^www\./, "");

type Answers = { citations?: Citation[] }[];

/** Fill in full links, looking across every answer given. */
export function linkSources<T extends { citations?: Citation[] }>(answers: T[], known: Answers = answers): T[] {
  const pages = new Map<string, { key: string; url: string }[]>();
  for (const a of known)
    for (const c of a.citations ?? []) {
      if (!c?.url || isSiteRoot(c.url)) continue;
      const key = titleKey(c.title || "");
      if (key.length < MIN_TITLE) continue;
      const list = pages.get(site(c.domain)) ?? [];
      if (!list.some((p) => p.url === c.url)) list.push({ key, url: c.url });
      pages.set(site(c.domain), list);
    }
  if (pages.size === 0) return answers;
  return answers.map((a) => {
    if (!a.citations?.some((c) => c?.url && isSiteRoot(c.url))) return a;
    return {
      ...a,
      citations: a.citations.map((c) => {
        if (!c?.url || !isSiteRoot(c.url)) return c;
        const key = titleKey(c.title || "");
        if (key.length < MIN_TITLE) return c;
        const hits = (pages.get(site(c.domain)) ?? []).filter((p) => p.key === key || p.key.startsWith(key) || key.startsWith(p.key));
        /* two different pages with that title: we don't know which */
        return new Set(hits.map((h) => h.url)).size === 1 ? { ...c, url: hits[0].url } : c;
      }),
    };
  });
}

/** The same for a brand's scans: every AI's answers help each other. */
export function linkScanSources<S extends { questions: { citations?: Citation[] }[]; views?: { questions: { citations?: Citation[] }[] }[] }>(scans: S[]): S[] {
  if (!scans.some((s) => s.views?.length)) return scans;
  const known: Answers = scans.flatMap((s) => [...s.questions, ...(s.views ?? []).flatMap((v) => v.questions)]);
  return scans.map((s) => (s.views?.length ? { ...s, views: s.views.map((v) => ({ ...v, questions: linkSources(v.questions, known) })) } : s));
}
