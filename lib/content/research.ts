/* ── Content research: everything the page needs, from real data ───────
   RadarKit asks for a keyword, then asks the person to pick six "baseline"
   articles from Google and AI results. We start from a question the brand
   already tracks, so the evidence is already ours and nothing is asked:

     · ChatGPT's real answers to it (who it names, whether it names you)
     · the pages those answers cite, read live (type, length, headings,
       number-backed facts with their source)
     · the searches ChatGPT ran for it (its query fan-out), or predicted
       ones when the app didn't report them
     · questions people type around it (Google suggestions)
     · the brand: what it sells (confirmed setup + its own site) and its
       pages, for honest claims and internal links

   ~10–20 s, all in parallel, best effort: a page that won't load is
   skipped, never guessed.
   ───────────────────────────────────────────────────────────────────── */

import { suggest } from "@/lib/demand";
import { predictSearches } from "@/lib/fan-outs";
import { fetchSiteSignal } from "@/lib/site";
import type { BrandReport } from "@/lib/brand-report";
import type { PromptStat } from "@/lib/report-metrics";
import type { SetupBrand } from "@/lib/scan-setup";
import { readPage, type ReadPage } from "./pages";
import { MAX_BASELINES, type Baseline, type ContentFormat, type Fact, type Research } from "./types";

const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/* The search phrase behind a question: ChatGPT's own most-used search when
   it reported one, else the question without its question words. */
export function keywordFor(prompt: PromptStat, searches: string[]): string {
  const counts = new Map<string, number>();
  for (const r of prompt.history) {
    const s = r.search?.trim();
    if (s && norm(s) !== norm(prompt.question)) counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? searches[0];
  if (top && top.length <= 80) return top.replace(/\?$/, "");
  return prompt.question
    .replace(/[?.!]+$/, "")
    .replace(/^(what|which|who|how|where|is|are|can|should|do|does)\b\s*(is|are|the|a|an|do i|can i|should i)?\s*/i, "")
    .replace(/^(a good|an? |the )\s*/i, "")
    .replace(/^(the )?(best|top)\s+/i, "best ")
    .replace(/\s+(in|for)\s+20\d{2}$/i, "")
    .slice(0, 80)
    .trim();
}

/* The format to suggest: the question's topic first, then what the cited
   pages are. Always with the reason, in plain words. */
export function suggestFormat(prompt: PromptStat, baselines: Baseline[]): { format: ContentFormat; reason: string } {
  const types = new Map<string, number>();
  for (const b of baselines) types.set(b.type, (types.get(b.type) ?? 0) + Math.max(1, b.cited));
  const [topType, topN] = [...types.entries()].sort((a, b) => b[1] - a[1])[0] ?? ["", 0];
  const pages = baselines.filter((b) => b.type === topType).length;
  const q = prompt.question.toLowerCase();

  if (prompt.kind === "Comparison" || /\bvs\.?\b|versus|compare/.test(q))
    return { format: "comparison", reason: "This is a head-to-head question, so a comparison page answers it directly." };
  if (prompt.kind === "Alternatives" || /alternative/.test(q))
    return { format: "alternatives", reason: "Buyers asking for alternatives want a list of options with who each suits." };
  if (prompt.kind === "Problem" || /^(how|what should|what's the easiest|why)\b/.test(q))
    return { format: "guide", reason: "This is a problem question, so a step-by-step guide answers it best." };
  if (topType === "Forum" && topN > 0)
    return { format: "faq", reason: `ChatGPT cites forum threads here, so short direct answers fit best.` };
  if (topType === "Review" && pages >= 2)
    return { format: "review", reason: `ChatGPT cites ${pages} review pages for this question.` };
  if (topType === "Listicle" && pages >= 1)
    return { format: "listicle", reason: `ChatGPT cites ${pages} best-of ${pages === 1 ? "list" : "lists"} for this question.` };
  return {
    format: "listicle",
    reason: "Buyers asking for the best option get a ranked list from ChatGPT, so a best-of list fits.",
  };
}

/* Questions people type around the keyword (Google suggestions). */
async function peopleAsk(keyword: string, noun: string, language: string, country: string): Promise<string[]> {
  /* suggestions only come back for short seeds: three content words at most */
  const short = (s: string) =>
    s
      .toLowerCase()
      .replace(/\b20\d{2}\b/g, " ")
      .replace(/^(the\s+)?(best|top|good|great|a|an)\s+/g, "")
      .replace(/\b(for|in|with|to|of|and|or|that|which)\b.*$/, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(-3)
      .join(" ")
      .trim();
  const cores = [...new Set([short(keyword), short(noun)].filter((c) => c.length >= 3))];
  if (!cores.length) return [];
  const seeds = cores.flatMap((c) => [`how to choose ${c}`, `are ${c}`, `is ${c}`, `what ${c}`, `why ${c}`, `${c} vs`]).slice(0, 12);
  const lists = await Promise.all(seeds.map((s) => suggest(s, language, country)));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of lists.flat()) {
    const t = s.trim().replace(/\s+/g, " ");
    const k = norm(t);
    if (t.length < 12 || seen.has(k)) continue;
    if (!/^(how|what|is|are|can|which|why|does|do|should|when|where)\b/i.test(t) && !/\bvs\b/i.test(t)) continue;
    seen.add(k);
    out.push(/\bvs\b/i.test(t) || t.endsWith("?") ? t : `${t}?`);
    if (out.length >= 8) break;
  }
  return out;
}

export interface ResearchInput {
  report: BrandReport;
  prompt: PromptStat;
  brand: SetupBrand | null;
  rivals: string[];
  /** optimize mode: the page to improve */
  sourceUrl?: string;
  /** the page's own subject, when the recommendation set one */
  keyword?: string;
  language?: string;
  country?: string;
}

export async function researchPrompt(input: ResearchInput): Promise<{ research: Research; keyword: string; format: ContentFormat }> {
  const { report, prompt } = input;
  const domain = report.model.you.domain ?? report.history[0]?.domain ?? "";
  const brandName = input.brand?.brandName || report.model.you.name;
  const language = input.language ?? "en";
  const country = input.country ?? "";

  /* searches ChatGPT ran for this question, across every scan */
  const searchSet = new Map<string, number>();
  const target = norm(prompt.question);
  for (const scan of report.history)
    for (const q of scan.questions)
      if (norm(q.question) === target)
        for (const s of [...(q.fanOuts ?? []), q.searchQuery ?? ""].map((x) => x.trim()).filter(Boolean))
          if (norm(s) !== target) searchSet.set(s, (searchSet.get(s) ?? 0) + 1);

  /* cited pages, most cited first; your own pages are not baselines */
  const cited = new Map<string, { url: string; title: string; domain: string; n: number }>();
  for (const r of prompt.history)
    for (const s of r.sources) {
      const d = s.domain || hostOf(s.url);
      if (!s.url || (domain && d.endsWith(domain))) continue;
      const e = cited.get(s.url) ?? { url: s.url, title: s.title, domain: d, n: 0 };
      e.n += 1;
      cited.set(s.url, e);
    }
  /* deep pages (an article, a product page) teach more than a homepage,
     which is often all a source chip names */
  const isHome = (u: string) => {
    try {
      return new URL(u).pathname.replace(/\/+$/, "") === "";
    } catch {
      return true;
    }
  };
  const candidates = [...cited.values()]
    .sort((a, b) => Number(isHome(a.url)) - Number(isHome(b.url)) || b.n - a.n)
    .slice(0, 12);
  /* related: the deep pages ChatGPT cites for the brand's other questions
     (same category, same trust). Offered as sources, and read for facts. */
  /* closest to this question first (its words in the address or title),
     editorial pages before shop pages: a comparison learns from articles */
  const qWords = new Set(norm(prompt.question).split(" ").filter((w) => w.length > 3));
  const relevance = (c: { url: string; title: string }) => {
    const text = norm(`${c.url.replace(/[/_.-]+/g, " ")} ${c.title}`);
    const overlap = [...qWords].filter((w) => text.includes(w)).length;
    const editorial = /\/(blog|blogs|guide|guides|article|articles|news|magazine|journal|stories|learn|resources?)\/|best|vs|versus|review|alternative|compar|top-\d/i.test(c.url) ? 2 : 0;
    const shop = /\/(product|products|shop|collections?|p|cart)\//i.test(c.url) ? -2 : 0;
    return overlap + editorial + shop;
  };
  const extra = report.model.citations
    .filter((c) => !cited.has(c.url) && !isHome(c.url) && !(domain && c.domain.endsWith(domain)))
    .map((c) => ({ ...c, rel: relevance(c) }))
    .sort((a, b) => b.rel - a.rel || b.cited - a.cited)
    .slice(0, 10);

  const [pages, extraPages, site, predicted, original] = await Promise.all([
    Promise.all(candidates.map((c) => readPage(c.url))),
    Promise.all(extra.map((c) => readPage(c.url))),
    domain ? fetchSiteSignal(domain).catch(() => null) : Promise.resolve(null),
    searchSet.size >= 3 ? Promise.resolve([] as string[]) : predictSearches([prompt.question]).then((r) => r[0] ?? []).catch(() => []),
    input.sourceUrl ? readPage(input.sourceUrl, { timeoutMs: 12_000 }) : Promise.resolve(null),
  ]);

  const baselines: Baseline[] = [];
  const facts: Fact[] = [];
  const seenUrl = new Set<string>();
  const add = (p: ReadPage | null, cites: number, source: Baseline["source"]) => {
    if (!p || seenUrl.has(p.url)) return;
    seenUrl.add(p.url);
    baselines.push(toBaseline(p, cites, source));
    for (const f of p.facts) if (facts.length < 14) facts.push(f);
  };
  pages.forEach((p, i) => add(p, candidates[i].n, "cited"));
  extraPages.forEach((p, i) => add(p, extra[i].cited, "related"));

  const searches = [
    ...[...searchSet.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => s),
    ...predicted,
  ]
    .filter((s, i, all) => all.findIndex((x) => norm(x) === norm(s)) === i)
    .slice(0, 8);

  const keyword = input.keyword || keywordFor(prompt, searches);
  const questions = await peopleAsk(keyword, input.brand?.nounPhrase || report.category || "", language, country).catch(() => []);
  const { format, reason } = suggestFormat(prompt, baselines);

  const latest = prompt.history[0];
  /* link targets: the brand's own pages ChatGPT already cites (proven),
     then the pages its site links from the homepage, then home */
  const ownCited = report.model.citations
    .filter((c) => domain && c.domain.endsWith(domain) && !isHome(c.url))
    .sort((a, b) => b.cited - a.cited)
    .map((c) => ({ url: c.url, title: c.title || c.url.replace(/^https?:\/\/[^/]+/, "") }));
  const brandPages = [...ownCited, ...(site?.subPages ?? []).map((p) => ({ url: p.url, title: p.title || p.type }))]
    .concat(domain ? [{ url: `https://${domain}/`, title: `${brandName} home` }] : [])
    .filter((p, i, all) => p.url && all.findIndex((x) => x.url === p.url) === i)
    .slice(0, 12);
  const summary = site?.ok
    ? [site.title, site.description, site.h1, site.headings.slice(0, 12).join(" · "), site.bodyText.slice(0, 1600)]
        .filter(Boolean)
        .join("\n")
        .slice(0, 2600)
    : "";

  const research: Research = {
    answers: prompt.runs,
    named: prompt.named,
    /* with each brand's site, for its real logo */
    rivalsNamed: prompt.competitors.slice(0, 8).map((c) => {
      const d = report.model.brands.find((b) => b.name === c.name)?.domain;
      return d ? { ...c, domain: d } : c;
    }),
    latestAnswer: (latest?.text ?? "").slice(0, 1200),
    baselines,
    facts,
    searches,
    questions,
    brandPages,
    brand: {
      name: brandName,
      domain,
      sells: input.brand?.nounPhrase || report.category || "",
      audience: input.brand?.audience || "",
      summary,
    },
    rivals: input.rivals.slice(0, 10),
    formatReason: reason,
    ...(original
      ? { original: { url: original.url, title: original.title, markdown: original.markdown, words: original.words } }
      : {}),
  };
  /* improving a page: its own type decides the shape, never our guess */
  const ownFormat: ContentFormat | null = original
    ? ({ Listicle: "listicle", Comparison: "comparison", Alternatives: "alternatives", Review: "review", Guide: "guide" } as Record<string, ContentFormat>)[original.type] ?? "page"
    : null;
  preselect(baselines, original ? (ownFormat ?? "page") : undefined);
  return { research, keyword, format: ownFormat ?? format };
}

/* ── Pages to learn from ──────────────────────────────────────────── */

export function toBaseline(p: ReadPage, cited: number, source: Baseline["source"]): Baseline {
  return {
    url: p.url,
    title: p.title,
    description: p.description,
    domain: p.domain,
    type: p.type,
    words: p.words,
    headings: p.headings.slice(0, 16),
    cited,
    source,
    selected: false,
    md: p.markdown.slice(0, 8000),
  };
}

/* The six to start with (the person can change them): pages ChatGPT
   cites for THIS question first, real articles before thin pages. */
export function preselect(list: Baseline[], format?: ContentFormat): void {
  const article = (b: Baseline) => b.type === "Listicle" || b.type === "Comparison" || b.type === "Guide" || b.type === "Article" || b.type === "Review" || b.type === "Alternatives";
  /* an article learns from articles; improving a product page, from pages like it */
  const shape = (b: Baseline) => (format === "page" ? (b.type === "Product page" ? 2 : 0) : article(b) ? 3 : b.type === "Product page" ? -3 : 0);
  const rank = (b: Baseline) =>
    (b.source === "cited" ? 10 : b.source === "custom" ? 12 : 0) + Math.min(b.cited, 5) + (b.words >= 400 ? 3 : b.words >= 200 ? 1 : -4) + shape(b);
  const order = [...list].sort((a, b) => rank(b) - rank(a));
  const pick = new Set(order.filter((b) => b.words >= 150).slice(0, MAX_BASELINES).map((b) => b.url));
  for (const b of list) b.selected = pick.has(b.url);
}
