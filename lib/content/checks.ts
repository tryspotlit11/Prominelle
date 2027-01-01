/* ── AI readiness: how likely ChatGPT is to lift this page ─────────────
   RadarKit scores drafts like an SEO tool (term density against Google
   results). An AI answer doesn't count keywords; it lifts a page that
   answers the question at once, covers the searches it runs, backs claims
   with sources, names the options and is easy to quote. So the score is a
   short checklist built from THIS question's real data, every item in
   plain words with a one-click fix. Pure and browser-safe: the editor
   re-scores on every change without a server call.
   ───────────────────────────────────────────────────────────────────── */

import { plainText, splitBlocks, splitSections, wordCount, extractFaq } from "./markdown";
import { focusSubject, subjectPhrase } from "./honest";
import type { ContentFormat, ContentSettings, Research } from "./types";

export type CheckStatus = "pass" | "warn" | "fail";

export interface ContentCheck {
  id: string;
  label: string;
  /** what we found, in plain words */
  detail: string;
  status: CheckStatus;
  weight: number;
  /** the instruction the AI gets for "Fix" (absent = nothing to fix) */
  fix?: string;
}

const STOP = new Set(
  "the a an and or for to of in on with without is are was were be by at as it its this that these those what which who how why when where do does did can could should would will your you my our their best top vs versus about from into than then more most any all also just very there here have has had get gets not no yes 2024 2025 2026 2027".split(
    " ",
  ),
);

export function contentWords(s: string): string[] {
  /* "eco-friendly" counts as "eco" + "friendly", like a search box reads it */
  return (s.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}']*/gu) ?? []).filter((w) => w.length > 2 && !STOP.has(w));
}

/* everyday words every page uses: never a term to aim for on their own,
   nor at the edge of a phrase ("see new", "work years") */
export const GENERIC = new Set(
  `about above across after again against along also although always among another anyone anything around away back based because been before being below best better between both bring brings came come comes coming could day days does doing done down during each easy either else enough even ever every everyone everything find first five four free full give given gives going gone good great half hand have having help here high however into keep kind know last least less like likely little long look looking lot lots made make makes making many might much must need needs never next nice often once one only other others over own part people per place plus put quite rather read real really right said same say says see seen several shall should show side since small some something sometimes soon still such sure take takes than thank that them they thing things think this those though three through time times today together took top toward two under until upon used uses using usually want way ways well went were what whatever when where whether which while who whole whose why will with within without work works would year years yet new old big lot add added adds get got gets let lets may per via etc click shop buy order view learn share follow page site home menu account cart sign search contact policy privacy terms customers customer item items sale`.split(/\s+/),
);


/* shop chrome that reads like a fact: review summaries ("Comfort (12%):
   customers appreciated…") and store policies (returns, shipping) */
export const SHOP_FACT =
  /\(\d+%\)\s*:|\bcustomers? (appreciated|expressed|said|noted|mentioned|love[ds]?|liked)\b|\b(refund|returns?|return policy|exchanges?|warranty|unworn|full-price|in stock|shipping|ships? (in|within))\b/i;

/** A term not worth aiming for: one short or everyday word (old analyses have some). */
export function isGenericTerm(term: string): boolean {
  const w = term.trim().toLowerCase().split(/\s+/);
  return GENERIC.has(w[0]) || GENERIC.has(w[w.length - 1]) || (w.length === 1 && w[0].length < 4);
}

/* A phrase counts as covered when most of its content words appear. */
function covered(phrase: string, textWords: Set<string>, min = 0.6): boolean {
  const words = [...new Set(contentWords(phrase))];
  if (words.length === 0) return true;
  const hit = words.filter((w) => textWords.has(w) || textWords.has(w.replace(/s$/, ""))).length;
  return hit / words.length >= min;
}

const LIST_FORMATS: ContentFormat[] = ["listicle", "comparison", "alternatives"];

export function checkContent(input: {
  title: string;
  body: string;
  prompt: string;
  format: ContentFormat;
  settings: ContentSettings;
  research: Research | null;
  /** scoring a page we learn from: its brand and links aren't ours */
  forBaseline?: boolean;
}): { score: number; checks: ContentCheck[] } {
  const { body, format, settings } = input;
  const research = focusSubject(input.research);
  /* a page about "X alternatives" opens with that, not with the wider question */
  const prompt = research?.subject && !input.forBaseline ? subjectPhrase(research.subject, research.brand.name) : input.prompt;
  const text = plainText(body);
  const lower = text.toLowerCase();
  const words = new Set(contentWords(text).flatMap((w) => [w, w.replace(/s$/, "")]));
  const sections = splitSections(body);
  const h2 = sections.filter((s) => s.heading).length;
  const brand = research?.brand.name ?? "";
  const brandDomain = research?.brand.domain ?? "";
  const checks: ContentCheck[] = [];

  /* 1 · answer first */
  const opening = sections[0]?.heading === null ? plainText(sections[0].md) : "";
  const firstWords = opening.split(/\s+/).slice(0, 80).join(" ");
  const answers = firstWords.length > 0 && covered(prompt, new Set(contentWords(firstWords)));
  checks.push({
    id: "answer",
    label: "Answers the question first",
    weight: 15,
    status: answers ? "pass" : opening ? "warn" : "fail",
    detail: answers
      ? "The opening answers the question straight away, the part AI quotes first."
      : "Start with a 2–3 sentence direct answer. AI lifts the first clear answer it finds.",
    fix: answers
      ? undefined
      : `Rewrite the opening (the text before the first "## " heading) so its first 2–3 sentences directly answer: "${prompt}". No warm-up sentences.`,
  });

  /* 2 · the searches ChatGPT runs */
  const searches = research?.searches ?? [];
  if (searches.length) {
    const missing = searches.filter((s) => !covered(s, words));
    const ratio = 1 - missing.length / searches.length;
    checks.push({
      id: "searches",
      label: "Covers ChatGPT’s searches",
      weight: 15,
      status: ratio >= 0.7 ? "pass" : ratio >= 0.4 ? "warn" : "fail",
      detail: `${searches.length - missing.length} of ${searches.length} searches ChatGPT runs for this question are covered.${missing.length ? ` Missing: “${missing.slice(0, 2).join("”, “")}”.` : ""}`,
      fix: missing.length
        ? `Cover these searches with a short paragraph or section each, in the best place: ${missing.map((m) => `"${m}"`).join(", ")}.`
        : undefined,
    });
  }

  /* 3 · facts with sources */
  const links = [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]);
  const external = links.filter((u) => brandDomain && !u.includes(brandDomain));
  /* only ask for sourced facts when the cited pages gave us some: a fix
     the AI can't make (it may not invent numbers) is no fix */
  if ((research?.facts.length ?? 0) > 0 || external.length > 0) checks.push({
    id: "facts",
    label: "Facts with sources",
    weight: 15,
    status: external.length >= 3 ? "pass" : external.length >= 1 ? "warn" : "fail",
    detail:
      external.length >= 3
        ? `${external.length} claims link to their source. AI trusts and cites checkable facts.`
        : `${external.length} sourced ${external.length === 1 ? "fact" : "facts"}. Add a few numbers with links; AI prefers claims it can check.`,
    fix:
      external.length >= 3
        ? undefined
        : "Add 2–3 specific facts from the FACTS list, each with an inline markdown link to its source, where they support the point.",
  });

  /* 4 · says who you are */
  if (brand && !input.forBaseline) {
    /* no lookbehind: this runs in the browser, and older Safari lacks it */
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "giu");
    const hits = [...text.matchAll(re)];
    const early = hits.length > 0 && (hits[0].index ?? 0) < text.length * 0.4;
    checks.push({
      id: "brand",
      label: `Says what ${brand} does`,
      weight: 10,
      status: hits.length >= 2 && early ? "pass" : hits.length >= 1 ? "warn" : "fail",
      detail:
        hits.length >= 2 && early
          ? `${brand} is named ${hits.length} times, early, with what it does.`
          : `Name ${brand} early and say plainly what it does and who it suits, so AI can repeat it.`,
      fix:
        hits.length >= 2 && early
          ? undefined
          : `Mention ${brand} earlier and where it genuinely fits, each time with a concrete point about what it does (only facts from BRAND).`,
    });
  }

  /* 5 · names the options AI names (list-type pages) */
  if (LIST_FORMATS.includes(format)) {
    /* the brands ChatGPT names for THIS question; tracked rivals only when
       it named none (a shoe rival is no option on an activewear list) */
    const named4q = (research?.rivalsNamed ?? []).map((r) => r.name).filter((r) => r && r !== brand);
    const pool = (named4q.length ? named4q.slice(0, 6) : (research?.rivals ?? []).slice(0, 5)).filter((r) => r && r !== brand);
    const named = pool.filter((r) => lower.includes(r.toLowerCase()));
    checks.push({
      id: "rivals",
      label: "Covers the options AI names",
      weight: 10,
      status: named.length >= 3 || (pool.length > 0 && named.length >= pool.length) ? "pass" : named.length >= 1 ? "warn" : "fail",
      detail: pool.length
        ? `${named.length} of the ${Math.min(pool.length, 8)} brands ChatGPT names here are covered. A fair list is the kind AI cites.`
        : "No rivals known for this question yet.",
      fix:
        named.length >= 3 || pool.length === 0
          ? undefined
          : `Cover these options fairly, with who each suits: ${pool.filter((r) => !named.includes(r)).slice(0, 4).join(", ")}.`,
    });
  }

  /* 6 · easy to lift */
  const hasList = /^\s*([-*+]|\d+[.)])\s+/m.test(body);
  const hasTable = /^\s*\|.*\|\s*$/m.test(body);
  checks.push({
    id: "structure",
    label: "Easy to quote",
    weight: 10,
    status: h2 >= 4 && (hasList || hasTable) ? "pass" : h2 >= 3 ? "warn" : "fail",
    detail:
      h2 >= 4 && (hasList || hasTable)
        ? `${h2} clear sections with ${hasTable ? "a table" : "lists"}. AI lifts tidy blocks like these.`
        : "Break the page into clear sections with lists or a table. AI quotes tidy blocks, not walls of text.",
    fix:
      h2 >= 4 && (hasList || hasTable)
        ? undefined
        : `Restructure into at least 5 "## " sections with short paragraphs, and turn comparisons into a markdown table or bullet lists.`,
  });

  /* 7 · FAQ */
  if (settings.faq) {
    const faq = extractFaq(body);
    checks.push({
      id: "faq",
      label: "FAQ section",
      weight: 10,
      status: faq.length >= 3 ? "pass" : faq.length >= 1 ? "warn" : "fail",
      detail:
        faq.length >= 3
          ? `${faq.length} questions answered. They also become FAQ schema.`
          : "Add 4–5 short questions and answers. AI often answers follow-ups from FAQ blocks.",
      fix:
        faq.length >= 3
          ? undefined
          : `Add a "## Frequently asked questions" section at the end with 4–5 "### " questions (use QUESTIONS) and 2–3 sentence answers.`,
    });
  }

  /* 8 · length like the pages AI cites */
  const wc = wordCount(body);
  const target = targetWords(research, format);
  checks.push({
    id: "length",
    label: "Right length",
    weight: 10,
    status: wc >= target * 0.75 && wc <= target * 1.7 ? "pass" : wc >= target * 0.5 ? "warn" : "fail",
    detail: `${wc.toLocaleString("en-US")} words. The pages ChatGPT cites here run about ${target.toLocaleString("en-US")}.`,
    fix:
      wc >= target * 0.75
        ? wc > target * 1.7
          ? `Tighten the article to about ${target} words: cut repetition and filler, keep every fact and section.`
          : undefined
        : `Expand the thinnest sections with useful specifics (examples, steps, numbers) to reach about ${target} words. No filler.`,
  });

  /* 9 · up to date (list-type pages) */
  if ([...LIST_FORMATS, "review" as ContentFormat].includes(format)) {
    const year = String(new Date().getFullYear());
    const fresh = text.includes(year);
    checks.push({
      id: "fresh",
      label: "Clearly current",
      weight: 5,
      status: fresh ? "pass" : "warn",
      detail: fresh ? `Says it is current for ${year}.` : `Say it is current for ${year}. AI prefers recent lists.`,
      fix: fresh ? undefined : `Make clear the page is current for ${year} (title or opening, and where prices or features are compared).`,
    });
  }

  /* 10 · links to your own pages */
  if ((research?.brandPages.length ?? 0) > 0 && !input.forBaseline) {
    const own = links.filter((u) => brandDomain && u.includes(brandDomain)).length;
    checks.push({
      id: "links",
      label: "Links to your pages",
      weight: 5,
      status: own >= 2 ? "pass" : own === 1 ? "warn" : "fail",
      detail: own >= 1 ? `${own} ${own === 1 ? "link" : "links"} to your own pages.` : "Link 2–3 of your own pages, so AI can follow you to the source.",
      fix: own >= 2 ? undefined : "Add 2–3 natural links to the most relevant pages in BRAND PAGES.",
    });
  }

  /* 11 · readable */
  const sentences = text.replace(/([.!?])\s+/g, "$1\n").split("\n").filter((s) => s.split(" ").length > 2);
  const avg = sentences.length ? sentences.reduce((n, s) => n + s.split(" ").length, 0) / sentences.length : 0;
  checks.push({
    id: "readable",
    label: "Short, clear sentences",
    weight: 5,
    status: avg <= 22 ? "pass" : avg <= 28 ? "warn" : "fail",
    detail: `About ${Math.round(avg)} words a sentence${avg <= 22 ? ". Easy to read and to quote." : ". Aim for under 20."}`,
    fix: avg <= 22 ? undefined : "Split long sentences so most are under 20 words. Keep the meaning and every fact.",
  });

  const total = checks.reduce((n, c) => n + c.weight, 0) || 1;
  const got = checks.reduce((n, c) => n + c.weight * (c.status === "pass" ? 1 : c.status === "warn" ? 0.5 : 0), 0);
  return { score: Math.round((got / total) * 100), checks };
}

/** The length to aim for: the cited pages' median, within sane bounds.
    An improved page ("page": a product or landing page) aims at its own
    length or the cited pages', whichever is longer, with a lower floor:
    a product page isn't an 800-word article. */
export function targetWords(research: Research | null, format?: ContentFormat): number {
  const counts = (research?.baselines ?? []).map((b) => b.words).filter((w) => w >= 200).sort((a, b) => a - b);
  const median = counts.length ? counts[Math.floor(counts.length / 2)] : 1200;
  if (format === "page") {
    const own = research?.original?.words ?? 0;
    return Math.round(Math.min(2000, Math.max(400, median, own)) / 50) * 50;
  }
  return Math.round(Math.min(2400, Math.max(800, median)) / 50) * 50;
}

/* ── The content score (RadarKit's gauge, built on AI signals) ───────── */

export type TermState = "under" | "good" | "over";

export interface Coverage {
  terms: { term: string; count: number; min: number; max: number; state: TermState }[];
  topics: { name: string; covered: boolean }[];
  entities: { name: string; covered: boolean }[];
}

function countPhrase(text: string, phrase: string): number {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=[^\\p{L}\\p{N}]|$)`, "giu");
  return (text.match(re) ?? []).length;
}

export function coverage(body: string, all: Research | null): Coverage {
  const research = focusSubject(all);
  const text = plainText(body).toLowerCase();
  const words = new Set(contentWords(text).flatMap((w) => [w, w.replace(/s$/, "")]));
  const terms = (research?.terms ?? []).filter((t) => !isGenericTerm(t.term)).map((t) => {
    const count = countPhrase(text, t.term);
    return { ...t, count, state: (count < t.min ? "under" : count > t.max ? "over" : "good") as TermState };
  });
  return {
    terms,
    topics: (research?.topics ?? []).map((name) => ({ name, covered: covered(name, words) })),
    entities: (research?.entities ?? []).map((name) => ({ name, covered: countPhrase(text, name.toLowerCase()) > 0 })),
  };
}

/* Flesch–Kincaid grade, with plain labels */
function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length <= 3) return 1;
  const groups = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

export function readability(md: string): { grade: number; label: string } {
  /* prose only: a heading or table cell has no full stop and would read as
     one endless sentence; each paragraph or list item ends a sentence */
  const text = splitBlocks(md)
    .filter((b) => !/^(#{1,6}\s|\||!\[)/.test(b.trim()))
    .flatMap((b) => b.split("\n"))
    .map((line) => plainText(line).trim())
    .filter(Boolean)
    .map((line) => (/[.!?]$/.test(line) ? line : `${line}.`))
    .join(" ");
  const sentences = text.replace(/([.!?])\s+/g, "$1\n").split("\n").filter((x) => x.trim().split(" ").length > 2);
  const words = text.split(/\s+/).filter((w) => /[a-z]/i.test(w));
  if (!words.length || !sentences.length) return { grade: 0, label: "—" };
  const syl = words.reduce((n, w) => n + syllables(w), 0);
  const grade = Math.max(0, 0.39 * (words.length / sentences.length) + 11.8 * (syl / words.length) - 15.59);
  return { grade: Math.round(grade * 10) / 10, label: gradeLabel(grade) };
}

export function gradeLabel(grade: number): string {
  return grade <= 6 ? "Very easy" : grade <= 8 ? "Plain English" : grade <= 10 ? "High school" : grade <= 13 ? "College" : "College graduate";
}

export interface ContentScore {
  /** 0–100: AI readiness and coverage of what the cited pages cover */
  score: number;
  readiness: number;
  checks: ContentCheck[];
  coverage: Coverage;
  words: number;
  wordRange: [number, number];
  readability: { grade: number; label: string };
}

export function scoreContent(input: Parameters<typeof checkContent>[0]): ContentScore {
  const { score: readiness, checks } = checkContent(input);
  const cov = coverage(input.body, input.research);
  const words = wordCount(input.body);
  const target = targetWords(input.research, input.format);
  /* terms: full credit in range, partial when short, a little off when overused */
  const termScore = cov.terms.length
    ? cov.terms.reduce((n, t) => n + (t.state === "good" ? 1 : t.state === "over" ? 0.7 : Math.min(1, t.count / Math.max(1, t.min)) * 0.8), 0) / cov.terms.length
    : null;
  const share = (list: { covered: boolean }[]) => (list.length ? list.filter((x) => x.covered).length / list.length : null);
  const parts = [
    [termScore, 0.6],
    [share(cov.topics), 0.2],
    [share(cov.entities), 0.2],
  ].filter(([v]) => v !== null) as [number, number][];
  const covScore = parts.length ? parts.reduce((n, [v, w]) => n + v * w, 0) / parts.reduce((n, [, w]) => n + w, 0) : null;
  const score = covScore === null ? readiness : Math.round(readiness * 0.55 + covScore * 100 * 0.45);
  return {
    score,
    readiness,
    checks,
    coverage: cov,
    words,
    wordRange: [Math.round((target * 0.75) / 10) * 10, Math.round((target * 1.5) / 10) * 10],
    readability: readability(input.body),
  };
}

/** Is this search or question covered by the page (most of its words)? */
export function phraseCovered(phrase: string, body: string, min = 0.6): boolean {
  const words = new Set(contentWords(plainText(body)).flatMap((w) => [w, w.replace(/s$/, "")]));
  return covered(phrase, words, min);
}
