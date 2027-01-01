import { SHORTLISTS as ALL } from "./index";

/* What is a normal mention rate? Counted from the saved ChatGPT answers
   behind the shortlists. Frozen like first-pick.ts, so a later answer does not
   move a published number. "Mention rate" = answers naming the tool / answers
   asked, for one buyer question. */

const LAST_DAY = "2026-12-26";
export const BENCH_PATH = "/research/ai-visibility-benchmarks";
export const BENCH_PUBLISHED = "2027-01-02";

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
const pct = (x: number) => Math.round(x * 100);

export function benchmarks() {
  const topics = ALL.map((s) => ({ s, runs: s.runs.filter((r) => r.at.slice(0, 10) <= LAST_DAY) }))
    .filter((x) => x.runs.length > 1)
    .map(({ s, runs }) => {
      const n = runs.length;
      const count = new Map<string, number>();
      runs.forEach((r) => new Set(r.named).forEach((b) => count.set(b, (count.get(b) ?? 0) + 1)));
      const tools = [...count.entries()].map(([name, c]) => ({ name, c, rate: pct(c / n), domain: s.brands.find((b) => b.name === name)?.domain ?? "" })).sort((a, b) => b.c - a.c || a.name.localeCompare(b.name));
      const sites = new Map<string, number>();
      runs.forEach((r) => new Set(r.pages.map((p) => new URL(p.url).hostname.replace(/^www\./, ""))).forEach((d) => sites.set(d, (sites.get(d) ?? 0) + 1)));
      const top = [...sites.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
      return {
        slug: s.slug,
        name: s.category,
        question: s.question,
        answers: n,
        tools,
        perAnswer: Math.round(mean(runs.map((r) => new Set(r.named).size)) * 10) / 10,
        always: tools.filter((t) => t.c === n),
        once: tools.filter((t) => t.c === 1).length,
        topSite: top ? { domain: top[0], n: top[1] } : null,
      };
    })
    .sort((a, b) => b.always.length / b.tools.length - a.always.length / a.tools.length || a.name.localeCompare(b.name));

  const all = topics.flatMap((t) => t.tools.map((x) => ({ ...x, n: t.answers })));
  const at = (i: number) => pct(median(topics.map((t) => (t.tools[i] ? t.tools[i].c / t.answers : 0))));
  const band = (lo: number, hi: number) => all.filter((x) => x.c / x.n > lo && x.c / x.n <= hi).length;
  const days = ALL.flatMap((s) => s.runs.map((r) => r.at.slice(0, 10))).filter((d) => d <= LAST_DAY).sort();

  return {
    topics,
    answers: topics.reduce((n, t) => n + t.answers, 0),
    tools: all.length,
    perAnswer: median(topics.map((t) => t.perAnswer)),
    perCategory: median(topics.map((t) => t.tools.length)),
    always: all.filter((x) => x.c === x.n).length,
    once: all.filter((x) => x.c === 1).length,
    places: [1, 3, 5, 8, 10].map((p) => ({ place: p, rate: at(p - 1) })),
    bands: [
      { label: "Every answer", n: all.filter((x) => x.c === x.n).length },
      { label: "More than half", n: band(0.5, 0.9999) },
      { label: "Up to half", n: band(0, 0.5) },
    ],
    from: days[0],
    to: days.at(-1)!,
  };
}

export function benchmarksCsv() {
  const cell = (v: string | number) => {
    const s = String(v);
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const rows: (string | number)[][] = [
    ["category", "question", "tool", "answers_naming_it", "answers_checked", "mention_rate_percent"],
    ...benchmarks().topics.flatMap((t) => t.tools.map((x) => [t.name, t.question, x.name, x.c, t.answers, x.rate])),
  ];
  return `${rows.map((r) => r.map(cell).join(",")).join("\n")}\n`;
}
