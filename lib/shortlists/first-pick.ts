import { SHORTLISTS as ALL } from "./index";

/* Which tool ChatGPT writes first, and how often that changes between answers
   to the same question. The numbers behind /research/chatgpt-first-pick and
   the figures quoted in the guides. Counted from the saved answers, so the
   pages cannot disagree with the shortlists.

   "Named first" is the first tool in the answer text. It is not always the
   tool ChatGPT recommends most strongly, so the page says "named first". */

/* Dated, like study.ts: later answers do not move the published numbers. */
const LAST_DAY = "2026-12-26";
const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

export const FIRST_PICK_PATH = "/research/chatgpt-first-pick";
export const FIRST_PICK_PUBLISHED = "2026-12-31";

export function firstPick() {
  const lists = ALL.map((s) => ({ ...s, runs: s.runs.filter((r) => r.at.slice(0, 10) <= LAST_DAY) })).filter((s) => s.runs.length > 1);
  const runs = lists.flatMap((s) => s.runs);

  const topics = lists
    .map((s) => {
      const count = new Map<string, number>();
      s.runs.forEach((r) => count.set(r.named[0], (count.get(r.named[0]) ?? 0) + 1));
      const firsts = [...count.entries()].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n);
      return {
        slug: s.slug,
        name: s.category,
        question: s.question,
        answers: s.runs.length,
        firsts,
        changed: firsts.length > 1,
        steady: s.brands.filter((b) => s.runs.every((r) => r.named.includes(b.name))).length,
        tools: new Set(s.runs.flatMap((r) => r.named)).size,
      };
    })
    .sort((a, b) => a.firsts[0].n / a.answers - b.firsts[0].n / b.answers || a.name.localeCompare(b.name));

  const sites = new Map<string, { answers: number; topics: Set<string> }>();
  lists.forEach((s) =>
    s.runs.forEach((r) =>
      new Set(r.pages.map((p) => host(p.url))).forEach((d) => {
        const e = sites.get(d) ?? { answers: 0, topics: new Set<string>() };
        e.answers += 1;
        e.topics.add(s.slug);
        sites.set(d, e);
      }),
    ),
  );

  const mentions = runs.reduce((n, r) => n + r.named.length, 0);
  const own = runs.reduce((n, r) => n + r.ownSite.length, 0);
  const days = runs.map((r) => r.at.slice(0, 10)).sort();
  const tools = lists.flatMap((s) => [...new Set(s.runs.flatMap((r) => r.named))].map((name) => ({ inAll: s.runs.every((r) => r.named.includes(name)) })));

  return {
    topics,
    changed: topics.filter((t) => t.changed).length,
    answers: runs.length,
    mentions,
    own,
    ownShare: Math.round((own / mentions) * 100),
    tools: tools.length,
    onlySometimes: tools.filter((t) => !t.inAll).length,
    from: days[0],
    to: days.at(-1)!,
    sites: [...sites.entries()]
      .map(([domain, e]) => ({ domain, answers: e.answers, topics: e.topics.size }))
      .sort((a, b) => b.answers - a.answers || a.domain.localeCompare(b.domain)),
  };
}

const cell = (v: string | number) => {
  const t = String(v);
  return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

export function firstPickCsv() {
  const rows: (string | number)[][] = [
    ["category", "question", "tool", "answers_naming_it_first", "answers_checked"],
    ...firstPick().topics.flatMap((t) => t.firsts.map((f) => [t.name, t.question, f.name, f.n, t.answers])),
  ];
  return `${rows.map((r) => r.map(cell).join(",")).join("\n")}\n`;
}
