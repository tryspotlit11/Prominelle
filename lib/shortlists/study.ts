import { SHORTLISTS as ALL } from "./index";
import AGES from "./site-ages.json";

/* "What ChatGPT picks": the numbers behind /research/chatgpt-software-picks
   and its two CSV files. Everything is counted from the saved answers in
   runs/, so the page, the files and the shortlists can never disagree. */

/* The study is dated: it covers the topics we had asked about by this day.
   Shortlists added later stay out, so its published numbers do not move. */
const LAST_DAY = "2026-12-25";
const SHORTLISTS = ALL.filter((s) => s.runs.some((r) => r.at.slice(0, 10) <= LAST_DAY));

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1);
const pct = (x: number) => Math.round(x * 100);

/** shared items ÷ all items, for two answers to the same question */
function overlap(a: Set<string>, b: Set<string>) {
  const all = new Set([...a, ...b]).size;
  return all ? [...a].filter((x) => b.has(x)).length / all : 0;
}

/** average overlap over every pair of answers */
function pairs(sets: Set<string>[]) {
  const out: number[] = [];
  sets.forEach((a, i) => sets.slice(i + 1).forEach((b) => out.push(overlap(a, b))));
  return out.length ? mean(out) : 0;
}

/* Big review and community sites people expect to see. Counted over every
   link we saved: shown sources, search results, and links in the answer. */
const EXPECTED = ["reddit.com", "g2.com", "capterra.com", "trustpilot.com", "youtube.com"];

/* When each site's domain was registered, read from the official registries
   (RDAP) on 26 Dec 2026. Some endings (.co, .io, .so) publish no date there,
   so those sites are missing. A date can be a re-registration of an old name. */
const REGISTERED: Record<string, string> = AGES;
const NEW_SINCE = "2026-01-01";

export const STUDY_PATH = "/research/chatgpt-software-picks";
export const STUDY_PUBLISHED = "2026-12-26";

export function study() {
  const topics = SHORTLISTS.map((s) => {
    const withPages = s.runs.filter((r) => r.pages.length > 0);
    return {
      slug: s.slug,
      name: s.category,
      question: s.question,
      answers: s.runs.length,
      tools: s.brands.length,
      steadyTools: s.brands.filter((b) => b.runs === s.runs.length).map((b) => b.name),
      pages: new Set(s.runs.flatMap((r) => r.pages.map((p) => p.url))).size,
      toolOverlap: pct(pairs(s.runs.map((r) => new Set(r.named)))),
      pageOverlap: pct(pairs(withPages.map((r) => new Set(r.pages.map((p) => p.url))))),
      rawTool: pairs(s.runs.map((r) => new Set(r.named))),
      rawPage: pairs(withPages.map((r) => new Set(r.pages.map((p) => p.url)))),
    };
  });

  const runs = SHORTLISTS.flatMap((s) => s.runs.map((r) => ({ ...r, slug: s.slug })));
  const titles = new Map(runs.flatMap((r) => r.pages.map((p) => [p.url, p.title] as const)));
  const sites = new Map<string, { answers: number; topics: Set<string>; pages: Set<string> }>();
  for (const r of runs) {
    for (const d of new Set(r.pages.map((p) => host(p.url)))) {
      const e = sites.get(d) ?? { answers: 0, topics: new Set<string>(), pages: new Set<string>() };
      e.answers += 1;
      e.topics.add(r.slug);
      r.pages.filter((p) => host(p.url) === d).forEach((p) => e.pages.add(p.url));
      sites.set(d, e);
    }
  }
  const inAnswer = (text: string) => [...text.matchAll(/\]\((https?:[^)\s]+)\)/g)].map((m) => host(m[1]));
  const seen = runs.flatMap((r) => [...r.pages.map((p) => host(p.url)), ...inAnswer(r.answer)]);
  const days = runs.map((r) => r.at.slice(0, 10)).sort();

  const dated = [...sites.keys()].filter((d) => REGISTERED[d]);
  const fresh = new Set(dated.filter((d) => REGISTERED[d] >= NEW_SINCE));

  return {
    dated: dated.length,
    fresh: fresh.size,
    freshShare: pct(fresh.size / dated.length),
    freshAnswers: runs.filter((r) => r.pages.some((p) => fresh.has(host(p.url)))).length,
    topics: topics.sort((a, b) => b.rawTool - a.rawTool),
    answers: runs.length,
    from: days[0],
    to: days.at(-1)!,
    toolOverlap: pct(mean(topics.map((t) => t.rawTool))),
    pageOverlap: pct(mean(topics.map((t) => t.rawPage))),
    sites: [...sites.entries()]
      .map(([domain, e]) => ({ domain, registered: REGISTERED[domain] ?? null, answers: e.answers, topics: e.topics.size, pages: e.pages.size }))
      .sort((a, b) => b.topics - a.topics || b.answers - a.answers || a.domain.localeCompare(b.domain)),
    pages: titles.size,
    listPages: [...titles.values()].filter((t) => /\b(best|top)\b/i.test(t)).length,
    yearPages: [...titles.entries()].filter(([, t]) => /2026/.test(t)).length,
    answersWithPages: runs.filter((r) => r.pages.length > 0).length,
    expected: EXPECTED.map((d) => ({ domain: d, answers: seen.filter((x) => x === d || x.endsWith(`.${d}`)).length })),
  };
}

const cell = (v: string | number) => {
  const s = String(v);
  /* a leading = + - @ would run as a formula in a spreadsheet */
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
const csv = (rows: (string | number)[][]) => `${rows.map((r) => r.map(cell).join(",")).join("\n")}\n`;

export function toolsCsv() {
  return csv([
    ["category", "question", "tool", "answers_naming_it", "answers_checked"],
    ...SHORTLISTS.flatMap((s) => s.brands.map((b) => [s.category, s.question, b.name, b.runs, s.runs.length])),
  ]);
}

export function sourcesCsv() {
  return csv([
    ["category", "question", "answer", "date", "site", "site_registered", "page", "title"],
    ...SHORTLISTS.flatMap((s) =>
      s.runs.flatMap((r, i) => r.pages.map((p) => [s.category, s.question, i + 1, r.at.slice(0, 10), host(p.url), REGISTERED[host(p.url)] ?? "", p.url, p.title])),
    ),
  ]);
}
