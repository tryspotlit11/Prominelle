/* Page checks: SEO checker, on-page checker, compare, crawler, links, titles,
   density, TF*IDF, speed, mobile. Each rule is fixed and explained; no model
   is asked, so the same page always gets the same result. */

import robotsParser from "robots-parser";
import { type Facts, readFacts } from "./page";
import { type Page, ToolInputError, load, loadPage, pool, probe, rootDomain, toUrl, trace } from "./http";
import { DESC_PX, STOP, TITLE_PX, countPhrase, descPx, fit, titlePx, topPhrases, wordsOf } from "./text";
import type { Block, CheckItem, Tone, ToolResult } from "./types";

type Rule = CheckItem & { w: number };
type Group = { title: string; items: Rule[] };

const rule = (w: number, tone: Tone, label: string, detail?: string, fix?: string): Rule => ({ w, tone, label, detail, ...(fix && tone !== "pass" ? { fix } : {}) });

export const scoreOf = (items: Rule[]) => {
  const all = items.filter((i) => i.tone !== "info");
  const total = all.reduce((s, i) => s + i.w, 0);
  const got = all.reduce((s, i) => s + (i.tone === "pass" ? i.w : i.tone === "warn" ? i.w / 2 : 0), 0);
  return total ? Math.round((got / total) * 100) : 0;
};

const kb = (n: number) => (n >= 1_048_576 ? `${(n / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const short = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const pathOf = (u: string) => {
  const x = new URL(u);
  return x.pathname + x.search || "/";
};
const order: Record<Tone, number> = { fail: 0, warn: 1, pass: 2, info: 3 };
const toChecks = (title: string, items: Rule[]): Block => ({
  kind: "checks",
  title,
  items: [...items].sort((a, b) => order[a.tone] - order[b.tone]).map(({ tone, label, detail, fix }) => ({ tone, label, detail, fix })),
});

type SiteFiles = { robots: string | null; robotsOk: boolean; sitemap: string | null; httpsRedirect: boolean | null };

async function siteFiles(url: URL): Promise<SiteFiles> {
  const [robots, http] = await Promise.all([
    load(new URL("/robots.txt", url), { max: 500_000, timeoutMs: 7000 }).catch(() => null),
    trace(new URL(`http://${url.hostname}/`), { timeoutMs: 7000 })
      .then((t) => {
        t.last.body?.cancel().catch(() => {});
        return t.url.protocol === "https:";
      })
      .catch(() => null),
  ]);
  const text = robots?.ok && !/^\s*</.test(robots.html) ? robots.html : null;
  let sitemap = text?.match(/^\s*sitemap:\s*(\S+)/im)?.[1] ?? null;
  if (!sitemap) {
    const s = await load(new URL("/sitemap.xml", url), { max: 200_000, timeoutMs: 7000 }).catch(() => null);
    if (s?.ok && /<(urlset|sitemapindex)/i.test(s.html)) sitemap = s.url;
  }
  const robotsOk = text ? (robotsParser(new URL("/robots.txt", url).href, text).isAllowed(url.href, "Googlebot") ?? true) : true;
  return { robots: text, robotsOk, sitemap, httpsRedirect: http };
}

function metaRules(f: Facts): Rule[] {
  const tp = titlePx(f.title);
  const dp = descPx(f.description);
  const canon = f.canonical.replace(/\/$/, "");
  const self = f.url.replace(/[?#].*$/, "").replace(/\/$/, "");
  return [
    f.title
      ? rule(10, tp > TITLE_PX || tp < 200 ? "warn" : "pass", "Page title", `"${short(f.title)}" (${f.title.length} characters, about ${tp} px)`, tp > TITLE_PX ? "Google may cut it. Keep it under about 580 px, with the main words first." : "It is short. Say what the page is and who it is for.")
      : rule(10, "fail", "Page title is missing", undefined, "Add a <title> with the main topic of this page."),
    ...(f.titleCount > 1 ? [rule(4, "fail", `${f.titleCount} title tags`, "A page should have one.", "Remove the extra title tags.")] : []),
    f.description
      ? rule(7, dp > DESC_PX || dp < 350 ? "warn" : "pass", "Meta description", `"${short(f.description, 110)}" (${f.description.length} characters)`, dp > DESC_PX ? "Google may cut it. Keep it under about 155 characters." : "There is room for more. Use about 120 to 155 characters.")
      : rule(7, "fail", "Meta description is missing", undefined, "Write one or two sentences that say what the visitor gets."),
    f.canonical
      ? rule(4, canon === self ? "pass" : "warn", "Canonical address", short(f.canonical), "It points to another address, so Google may index that one instead. Keep it only if you meant that.")
      : rule(4, "warn", "No canonical address", undefined, "Add <link rel=\"canonical\"> with this page's own address."),
    f.noindex ? rule(12, "fail", "The page tells Google not to index it", f.robots, "Remove noindex if this page should be found.") : rule(12, "pass", "The page may be indexed"),
    rule(2, f.lang ? "pass" : "warn", f.lang ? `Language set to "${f.lang}"` : "Language not set", undefined, 'Add a lang attribute, such as <html lang="en">.'),
    rule(2, f.favicon ? "pass" : "warn", f.favicon ? "Favicon found" : "No favicon tag", undefined, "Add an icon. Google shows it beside your result."),
    rule(3, f.og["og:title"] && f.og["og:image"] ? "pass" : "warn", f.og["og:title"] && f.og["og:image"] ? "Social preview set" : "Social preview is incomplete", undefined, "Add og:title, og:description and og:image so shared links show a picture."),
  ];
}

function contentRules(f: Facts): Rule[] {
  const counts = new Map<string, number>();
  for (const p of f.paragraphs) if (p.length > 60) counts.set(p, (counts.get(p) ?? 0) + 1);
  const dup = [...counts.values()].filter((n) => n > 1).length;
  const noAlt = f.images.filter((i) => i.alt === null).length;
  const long = f.paragraphs.filter((p) => wordsOf(p).length > 120).length;
  return [
    rule(8, f.words >= 300 ? "pass" : f.words >= 120 ? "warn" : "fail", `${f.words.toLocaleString("en-US")} words in the page's HTML`, undefined, f.words < 120 ? "Almost no text arrives without JavaScript. Send the text in the HTML itself." : "Thin for most searches. Answer the questions a visitor has about this topic."),
    f.images.length
      ? rule(4, noAlt === 0 ? "pass" : noAlt / f.images.length > 0.5 ? "fail" : "warn", noAlt ? `${noAlt} of ${f.images.length} images have no alt attribute` : `All ${f.images.length} images have an alt attribute`, undefined, 'Describe each useful image. Use alt="" for decoration.')
      : rule(0, "info", "No images on the page"),
    rule(3, dup ? "warn" : "pass", dup ? `${dup} long paragraph${dup > 1 ? "s" : ""} repeated` : "No repeated paragraphs", undefined, "Keep each paragraph once."),
    rule(2, long > 2 ? "warn" : "pass", long > 2 ? `${long} very long paragraphs` : "Paragraphs are easy to read", undefined, "Break up paragraphs of more than 120 words."),
  ];
}

function structureRules(f: Facts): Rule[] {
  const h1 = f.headings.filter((h) => h.level === 1);
  let skip = "";
  for (let i = 1; i < f.headings.length; i++) if (f.headings[i].level - f.headings[i - 1].level > 1) { skip = `H${f.headings[i - 1].level} is followed by H${f.headings[i].level} ("${short(f.headings[i].text, 50)}")`; break; }
  const internal = f.links.filter((l) => l.internal);
  const noText = f.links.filter((l) => !l.text).length;
  return [
    h1.length === 1
      ? rule(8, h1[0].text ? "pass" : "fail", h1[0].text ? "One H1 heading" : "The H1 is empty", h1[0].text ? `"${short(h1[0].text)}"` : undefined, "Put the page's topic in the H1.")
      : rule(8, h1.length ? "warn" : "fail", h1.length ? `${h1.length} H1 headings` : "No H1 heading", h1.length ? h1.slice(0, 3).map((h) => `"${short(h.text, 40)}"`).join(", ") : undefined, "Use one H1 that says what the page is about."),
    rule(4, f.headings.some((h) => h.level === 2) ? "pass" : "warn", f.headings.some((h) => h.level === 2) ? `${f.headings.length} headings on the page` : "No H2 headings", undefined, "Split the text with H2 headings."),
    rule(2, skip ? "warn" : "pass", skip ? "Heading levels are skipped" : "Heading levels are in order", skip || undefined, "Go from H2 to H3, not from H2 to H4."),
    rule(5, internal.length >= 5 ? "pass" : internal.length ? "warn" : "fail", `${internal.length} links to your own pages`, undefined, "Link to your related pages, so visitors and crawlers find them."),
    rule(0, "info", `${f.links.length - internal.length} links to other websites`),
    rule(3, noText > 2 ? "warn" : "pass", noText ? `${noText} links without readable text` : "Every link has text", undefined, "Give icon links a label that says where they go."),
    f.schemaErrors
      ? rule(4, "fail", `${f.schemaErrors} broken structured data block${f.schemaErrors > 1 ? "s" : ""}`, undefined, "The JSON does not parse, so Google ignores it. Fix the syntax.")
      : rule(4, f.schemaTypes.length ? "pass" : "warn", f.schemaTypes.length ? "Structured data found" : "No structured data", f.schemaTypes.slice(0, 8).join(", ") || undefined, "Add JSON-LD that fits the page, such as Organization, Product or Article."),
  ];
}

function serverRules(f: Facts, page: Page, files?: SiteFiles): Rule[] {
  const hops = page.hops.length - 1;
  const zip = page.headers["content-encoding"];
  const out = [
    rule(8, f.url.startsWith("https:") ? "pass" : "fail", f.url.startsWith("https:") ? "The page uses HTTPS" : "The page does not use HTTPS", undefined, "Install a certificate and send http visitors to https."),
    rule(5, page.ttfb < 600 ? "pass" : page.ttfb < 1500 ? "warn" : "fail", `Server answered in ${page.ttfb} ms`, "Measured once, from our server.", "Use caching or a CDN. Under 600 ms is a good goal."),
    rule(3, hops < 1 ? "pass" : hops < 2 ? "info" : "warn", hops < 1 ? "No redirect before the page" : `${hops} redirect${hops > 1 ? "s" : ""} before the page`, undefined, "Link straight to the final address."),
    rule(3, zip ? "pass" : "warn", zip ? `Compressed (${zip})` : "The HTML is not compressed", undefined, "Turn on gzip or brotli on your server."),
    rule(3, page.bytes < 500_000 ? "pass" : page.bytes < 2_000_000 ? "warn" : "fail", `HTML size ${kb(page.bytes)}${page.truncated ? " or more" : ""}`, undefined, "Google reads only the first 2 MB of an HTML file. Move inline data and styles out."),
    rule(4, f.viewport ? "pass" : "fail", f.viewport ? "Ready for phone screens" : "No viewport tag", undefined, 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.'),
  ];
  if (files) {
    out.push(
      files.httpsRedirect === null ? rule(0, "info", "We could not test the http version") : rule(4, files.httpsRedirect ? "pass" : "fail", files.httpsRedirect ? "http goes to https" : "http does not go to https", undefined, "Redirect every http address to its https version with a 301."),
      rule(8, files.robotsOk ? "pass" : "fail", files.robotsOk ? "robots.txt lets Google in" : "robots.txt blocks Google from this page", undefined, "Remove the Disallow rule that matches this page."),
      rule(3, files.sitemap ? "pass" : "warn", files.sitemap ? "Sitemap found" : "No sitemap found", files.sitemap ? short(files.sitemap) : undefined, "Publish /sitemap.xml and name it in robots.txt."),
    );
  }
  return out;
}

function groupsOf(f: Facts, page: Page, files?: SiteFiles): Group[] {
  return [
    { title: "Title and meta tags", items: metaRules(f) },
    { title: "Content", items: contentRules(f) },
    { title: "Structure and links", items: structureRules(f) },
    { title: "Server and technical", items: serverRules(f, page, files) },
  ];
}

const snippet = (f: Facts): Block => ({
  kind: "snippet",
  title: "How it may look in Google",
  url: f.url,
  heading: f.title ? fit(f.title, 20, TITLE_PX) : "No title",
  description: f.description ? fit(f.description, 14, DESC_PX) : "No meta description. Google will pick a line from the page.",
});

const verdict = (n: number) => (n >= 85 ? "Strong page, few things to fix." : n >= 65 ? "Good base. Fix the red items first." : "Several basics are missing. Start from the top.");

function problems(groups: Group[]): Block[] {
  const bad = groups.flatMap((g) => g.items).filter((i) => i.tone === "fail" || i.tone === "warn").sort((a, b) => order[a.tone] - order[b.tone] || b.w - a.w).slice(0, 5);
  return bad.length ? [{ kind: "checks", title: "Fix these first", items: bad.map(({ tone, label, detail, fix }) => ({ tone, label, detail, fix })) }] : [];
}

export async function seoChecker(v: Record<string, string>): Promise<ToolResult> {
  const page = await loadPage(v.url);
  const f = readFacts(page);
  const groups = groupsOf(f, page, await siteFiles(new URL(page.url)));
  const score = scoreOf(groups.flatMap((g) => g.items));
  return {
    headline: `SEO score for ${f.host}${pathOf(f.url) === "/" ? "" : pathOf(f.url)}`,
    sub: verdict(score),
    score,
    stats: groups.map((g) => ({ label: g.title, value: `${scoreOf(g.items)}%` })),
    blocks: [...problems(groups), snippet(f), ...groups.map((g) => toChecks(g.title, g.items))],
  };
}

export async function onPageChecker(v: Record<string, string>): Promise<ToolResult> {
  const kw = v.keyword.trim().toLowerCase();
  const terms = [...new Set(wordsOf(kw))].filter((w) => !STOP.has(w));
  if (!terms.length) throw new ToolInputError("Enter the word or phrase you want this page to rank for.");
  const page = await loadPage(v.url);
  const f = readFacts(page);
  const has = (t: string) => countPhrase(t, kw) > 0;
  const all = (t: string) => terms.every((w) => countPhrase(t, w) > 0);
  const where = (w: number, name: string, text: string, fix: string) =>
    rule(w, has(text) ? "pass" : all(text) ? "warn" : "fail", has(text) ? `In the ${name}` : all(text) ? `The words are in the ${name}, not as one phrase` : `Not in the ${name}`, text ? `"${short(text)}"` : undefined, fix);
  const h1 = f.headings.filter((h) => h.level === 1).map((h) => h.text).join(" ");
  const h2 = f.headings.filter((h) => h.level === 2 || h.level === 3).map((h) => h.text).join(" . ");
  const first = wordsOf(f.mainText).slice(0, 120).join(" ");
  const n = countPhrase(f.mainText, kw);
  const words = wordsOf(f.mainText).length;
  const dens = words ? (n * wordsOf(kw).length * 100) / words : 0;
  const slug = decodeURIComponent(pathOf(f.url)).replace(/[-_/.+]+/g, " ");
  const alts = f.images.map((i) => i.alt ?? "").join(" . ");
  const kwRules = [
    where(10, "page title", f.title, "Put the phrase near the start of the title, if it reads well."),
    where(8, "H1 heading", h1, "Use the phrase, or a close version of it, in the H1."),
    where(5, "meta description", f.description, "Google shows matching words in bold. Use the phrase once."),
    where(6, "first 120 words", first, "Say what the page is about straight away."),
    where(4, "H2 and H3 headings", h2, "Use the phrase or a close version in one subheading."),
    pathOf(f.url) === "/" ? rule(0, "info", "Homepage, so there are no words in the address") : rule(4, all(slug) ? "pass" : "warn", all(slug) ? "In the page address" : "Not in the page address", pathOf(f.url), "Good to have on a new page. Do not change an old address only for this."),
    rule(2, all(alts) ? "pass" : "warn", all(alts) ? "In an image description" : "Not in any image description", undefined, "If a picture shows the topic, say so in its alt text."),
    rule(5, n === 0 ? "fail" : dens > 4 ? "warn" : "pass", `Used ${n} time${n === 1 ? "" : "s"} in the main text (${dens.toFixed(1)}%)`, `${words.toLocaleString("en-US")} words of main text`, n === 0 ? "Use the phrase in the text, where it fits." : "That is a lot. Use other words for some of them."),
  ];
  const groups: Group[] = [{ title: `Where "${kw}" appears`, items: kwRules }, ...groupsOf(f, page)];
  const score = Math.round(scoreOf(kwRules) * 0.6 + scoreOf(groups.slice(1).flatMap((g) => g.items)) * 0.4);
  const related = [...topPhrases(f.mainText, 2, 12), ...topPhrases(f.mainText, 3, 6)];
  return {
    headline: `On-page score for "${kw}"`,
    sub: `${f.host}${pathOf(f.url)}. 60% of the score is the keyword, 40% is the page itself.`,
    score,
    stats: [{ label: "Keyword use", value: `${scoreOf(kwRules)}%` }, { label: "Exact uses", value: String(n) }, { label: "Main text", value: `${words.toLocaleString("en-US")} words` }],
    blocks: [
      ...problems(groups),
      toChecks(groups[0].title, kwRules),
      snippet(f),
      ...(related.length ? [{ kind: "table" as const, title: "What the page talks about most", columns: ["Phrase", "Times"], rows: related.map((p) => [p.phrase, String(p.count)]) }] : []),
      ...groups.slice(1).map((g) => toChecks(g.title, g.items)),
    ],
  };
}

export async function seoCompare(v: Record<string, string>): Promise<ToolResult> {
  const pages = await Promise.all([loadPage(v.url), loadPage(v.rival)]);
  const [a, b] = pages.map((p) => ({ page: p, f: readFacts(p) }));
  const ga = groupsOf(a.f, a.page);
  const gb = groupsOf(b.f, b.page);
  const sa = scoreOf(ga.flatMap((g) => g.items));
  const sb = scoreOf(gb.flatMap((g) => g.items));
  const kw = v.keyword?.trim();
  const row = (label: string, fn: (x: typeof a) => string | number) => [label, String(fn(a)), String(fn(b))];
  const mine = new Set(topPhrases(a.f.mainText, 1, 400).map((p) => p.phrase));
  const gap = [...topPhrases(b.f.mainText, 2, 40), ...topPhrases(b.f.mainText, 1, 40)].filter((p) => p.count > 1 && !countPhrase(a.f.mainText, p.phrase) && !mine.has(p.phrase)).slice(0, 15);
  return {
    headline: sa === sb ? `Both pages score ${sa}` : `${sa > sb ? "Your page" : "The other page"} scores higher`,
    sub: `${a.f.host}: ${sa}. ${b.f.host}: ${sb}. These are page basics, not rankings.`,
    stats: [{ label: "Your page", value: `${sa}/100` }, { label: "Other page", value: `${sb}/100` }],
    blocks: [
      {
        kind: "table",
        title: "Side by side",
        columns: ["", "Your page", "Other page"],
        rows: [
          ...ga.map((g, i) => [g.title, `${scoreOf(g.items)}%`, `${scoreOf(gb[i].items)}%`]),
          row("Title", (x) => x.f.title || "Missing"),
          row("Meta description", (x) => x.f.description || "Missing"),
          row("H1", (x) => x.f.headings.find((h) => h.level === 1)?.text || "Missing"),
          row("Words in main text", (x) => wordsOf(x.f.mainText).length.toLocaleString("en-US")),
          row("Headings", (x) => x.f.headings.length),
          row("Links to own pages", (x) => x.f.links.filter((l) => l.internal).length),
          row("Links to other sites", (x) => x.f.links.filter((l) => !l.internal).length),
          row("Images", (x) => x.f.images.length),
          row("Structured data", (x) => x.f.schemaTypes.slice(0, 5).join(", ") || "None"),
          row("Server answer", (x) => `${x.page.ttfb} ms`),
          row("HTML size", (x) => kb(x.page.bytes)),
          ...(kw ? [row(`"${kw}" in the title`, (x) => (countPhrase(x.f.title, kw) ? "Yes" : "No")), row(`"${kw}" in the text`, (x) => `${countPhrase(x.f.mainText, kw)} times`)] : []),
        ],
      },
      ...(gap.length ? [{ kind: "table" as const, title: "Words they use and you don't", note: "Use the ones that fit your page. Skip brand names.", columns: ["Word or phrase", "Times on their page"], rows: gap.map((p) => [p.phrase, String(p.count)]) }] : []),
      toChecks("Your page: what to fix", ga.flatMap((g) => g.items).filter((i) => i.tone === "fail" || i.tone === "warn")),
    ],
  };
}

/* ── whole site ────────────────────────────────────────────────────── */

const SKIP = /\.(jpe?g|png|gif|webp|svg|pdf|zip|mp4|mp3|css|js|xml|json|ico|woff2?|dmg|exe)$/i;

async function crawl(start: string, maxPages: number, budgetMs: number) {
  const began = Date.now();
  const first = await loadPage(start);
  const root = rootDomain(new URL(first.url).hostname);
  const robotsText = await load(new URL("/robots.txt", first.url), { max: 500_000, timeoutMs: 6000 }).then((r) => (r.ok ? r.html : "")).catch(() => "");
  const robots = robotsParser(new URL("/robots.txt", first.url).href, robotsText);
  const key = (u: string) => u.replace(/^http:/, "https:").replace(/\/$/, "");
  const seen = new Set([key(first.url)]);
  const queue: string[] = [];
  const pages: { url: string; status: number; page?: Page; facts?: Facts; from?: string }[] = [];
  const from = new Map<string, string>();
  const take = (f: Facts) => {
    for (const l of f.links) {
      const u = new URL(l.href);
      if (!l.internal || u.hostname !== new URL(first.url).hostname || SKIP.test(u.pathname) || seen.has(key(l.href))) continue;
      seen.add(key(l.href));
      if (robots.isAllowed(l.href, "Prominelle") === false) continue;
      from.set(l.href, f.url);
      queue.push(l.href);
    }
  };
  const ff = readFacts(first);
  pages.push({ url: first.url, status: first.status, page: first, facts: ff });
  take(ff);
  while (queue.length && pages.length < maxPages && Date.now() - began < budgetMs) {
    const batch = queue.splice(0, Math.min(6, maxPages - pages.length));
    const got = await Promise.all(
      batch.map(async (u) => {
        try {
          const page = await load(u, { max: 1_500_000, timeoutMs: 8000 });
          const html = page.ok && /html/i.test(page.headers["content-type"] ?? "html");
          return { url: u, status: page.status, page, facts: html ? readFacts(page) : undefined, from: from.get(u) };
        } catch {
          return { url: u, status: 0, from: from.get(u) };
        }
      }),
    );
    for (const g of got) {
      pages.push(g);
      if (g.facts && rootDomain(g.facts.host) === root) take(g.facts);
    }
  }
  return { pages, left: queue.length, host: new URL(first.url).hostname };
}

export async function websiteCrawler(v: Record<string, string>): Promise<ToolResult> {
  const { pages, left, host } = await crawl(v.url, 30, 38_000);
  const ok = pages.filter((p) => p.facts);
  const dupes = (get: (f: Facts) => string) => {
    const m = new Map<string, string[]>();
    for (const p of ok) {
      const k = get(p.facts!);
      if (k) m.set(k, [...new Set([...(m.get(k) ?? []), p.facts!.url])]);
    }
    return [...m].filter(([, u]) => u.length > 1);
  };
  const issue = (label: string, bad: string[], tone: Tone, fix: string): CheckItem =>
    bad.length ? { tone, label: `${label}: ${bad.length}`, detail: bad.slice(0, 4).map(pathOf).join(", ") + (bad.length > 4 ? ", …" : ""), fix } : { tone: "pass", label: `${label}: none` };
  const urls = (fn: (f: Facts) => boolean) => ok.filter((p) => fn(p.facts!)).map((p) => p.url);
  const items = [
    issue("Broken pages", pages.filter((p) => p.status >= 400 || p.status === 0).map((p) => p.url), "fail", "Fix the page, or change the links that point to it."),
    issue("Pages without a title", urls((f) => !f.title), "fail", "Give each page its own title."),
    issue("Same title on several pages", dupes((f) => f.title).flatMap(([, u]) => u), "warn", "Write one title per page."),
    issue("Pages without a meta description", urls((f) => !f.description), "warn", "Add one or two sentences per page."),
    issue("Same description on several pages", dupes((f) => f.description).flatMap(([, u]) => u), "warn", "Write one description per page."),
    issue("Pages without an H1", urls((f) => !f.headings.some((h) => h.level === 1)), "warn", "Add one H1 per page."),
    issue("Pages with noindex", urls((f) => f.noindex), "warn", "Fine for login or cart pages. Remove it from pages you want found."),
    issue("Pages with under 150 words", urls((f) => f.words < 150), "warn", "Add useful text, or check that it does not need JavaScript."),
    issue("Slow pages (over 1.5 s)", ok.filter((p) => p.page!.ttfb > 1500).map((p) => p.url), "warn", "Add caching or a CDN."),
  ].sort((a, b) => order[a.tone] - order[b.tone]);
  const rows = pages.map((p) => [pathOf(p.url), p.status ? String(p.status) : "No answer", p.facts?.title || "-", p.facts ? String(p.facts.words) : "-", p.facts ? String(p.facts.links.filter((l) => l.internal).length) : "-"]);
  const bad = items.filter((i) => i.tone !== "pass").length;
  return {
    headline: `${pages.length} pages of ${host} checked`,
    sub: bad ? `${bad} kind${bad > 1 ? "s" : ""} of problem found.${left ? ` We saw ${left} more pages and stopped at the free limit.` : ""}` : "No problems of these kinds found.",
    stats: [{ label: "Pages read", value: String(pages.length) }, { label: "Broken", value: String(pages.filter((p) => p.status >= 400 || !p.status).length) }, { label: "Without description", value: String(urls((f) => !f.description).length) }],
    blocks: [{ kind: "checks", title: "Problems across the site", items }, { kind: "table", title: "Every page we read", columns: ["Page", "Status", "Title", "Words", "Internal links"], rows, csv: `${host}-pages.csv` }],
  };
}

export async function sitemapGenerator(v: Record<string, string>): Promise<ToolResult> {
  const { pages, left, host } = await crawl(v.url, 60, 42_000);
  const keep = new Map<string, string>();
  for (const p of pages) {
    if (!p.facts || p.facts.noindex || p.status !== 200) continue;
    const u = p.facts.canonical && new URL(p.facts.canonical).hostname === p.facts.host ? p.facts.canonical : p.facts.url;
    const mod = p.page?.headers["last-modified"];
    const d = mod ? new Date(mod) : null;
    keep.set(u, d && !Number.isNaN(+d) && Date.now() - +d > 86_400_000 ? d.toISOString().slice(0, 10) : "");
  }
  const xmlEsc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...keep].map(([u, d]) => `  <url>\n    <loc>${xmlEsc(u)}</loc>${d ? `\n    <lastmod>${d}</lastmod>` : ""}\n  </url>`).join("\n")}\n</urlset>\n`;
  const out = pages.length - keep.size;
  return {
    headline: `Sitemap with ${keep.size} page${keep.size === 1 ? "" : "s"} of ${host}`,
    sub: left ? `We stopped at the free limit. ${left} more pages were linked and are not in this file.` : "Every page we could reach by links is in the file.",
    blocks: [
      ...(out > 0 ? [{ kind: "note" as const, tone: "info" as const, text: `${out} address${out > 1 ? "es were" : " was"} left out: broken, marked noindex, not a web page, or a copy of a page already listed.` }] : []),
      { kind: "code", title: "sitemap.xml", filename: "sitemap.xml", content: xml, note: `Upload it to https://${host}/sitemap.xml, then add the line "Sitemap: https://${host}/sitemap.xml" to robots.txt.` },
    ],
  };
}

export async function brokenLinks(v: Record<string, string>): Promise<ToolResult> {
  const page = await loadPage(v.url);
  const f = readFacts(page);
  const uniq = [...new Map(f.links.map((l) => [l.href, l])).values()];
  const list = uniq.slice(0, 80);
  if (!list.length) throw new ToolInputError("We found no links in the HTML of this page. It may build its links with JavaScript.");
  const res = await pool(list, 10, async (l) => {
    const r = await probe(l.href);
    return { l, r: r.status > 0 ? r : await probe(l.href) };
  });
  const broken = res.filter(({ r }) => [404, 410].includes(r.status) || (r.status >= 500 && r.status !== 503) || r.status === 0);
  const unsure = res.filter(({ r }) => [-1, 400, 401, 403, 405, 406, 429, 503, 999, 310].includes(r.status));
  const moved = res.filter(({ r }) => r.redirected && r.status >= 200 && r.status < 300);
  const row = ({ l, r }: (typeof res)[number]) => [l.text || "(no text)", l.href, r.status > 0 ? String(r.status) : r.status ? "No answer" : "Domain not found", l.internal ? "Your site" : "Other site"];
  return {
    headline: broken.length ? `${broken.length} broken link${broken.length > 1 ? "s" : ""} on this page` : "No broken links on this page",
    sub: `${list.length} different links tested${uniq.length > list.length ? ` of ${uniq.length}. The free check stops at 80` : ""}.`,
    stats: [{ label: "Working", value: String(list.length - broken.length - unsure.length) }, { label: "Broken", value: String(broken.length) }, { label: "Redirected", value: String(moved.length) }, { label: "Could not tell", value: String(unsure.length) }],
    blocks: [
      ...(broken.length ? [{ kind: "table" as const, title: "Broken links", note: "404 and 410 mean that the page is gone.", columns: ["Link text", "Address", "Status", "Where"], rows: broken.map(row), csv: "broken-links.csv" }] : []),
      ...(moved.length ? [{ kind: "table" as const, title: "Links that redirect", note: "They work. Linking to the final address is a little faster.", columns: ["Link text", "You link to", "It ends at"], rows: moved.slice(0, 40).map(({ l, r }) => [l.text || "(no text)", l.href, r.url]) }] : []),
      ...(unsure.length ? [{ kind: "table" as const, title: "Open these yourself", note: "These sites were slow or turned our checker away. Most of them work fine in a browser.", columns: ["Link text", "Address", "Status", "Where"], rows: unsure.map(row) }] : []),
    ],
  };
}

const MEANS: Record<number, string> = { 200: "OK", 301: "Moved for good", 302: "Moved for now", 303: "See other", 307: "Moved for now", 308: "Moved for good", 403: "Refused", 404: "Not found", 410: "Gone", 429: "Too many visits", 500: "Server error", 503: "Not available" };
const says = (s: number) => `${s}${MEANS[s] ? ` ${MEANS[s]}` : ""}`;

export async function redirectChecker(v: Record<string, string>): Promise<ToolResult> {
  const lines = v.urls.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean).slice(0, 20);
  if (!lines.length) throw new ToolInputError("Enter at least one address.");
  const single = lines.length === 1;
  let targets = lines;
  if (single) {
    /* one address: also test the http and www versions of the same page */
    const u = toUrl(lines[0]);
    const bare = u.hostname.replace(/^www\./, "");
    if (u.hostname === bare && bare !== rootDomain(bare)) targets = [`http://${bare}`, `https://${bare}`].map((o) => o + u.pathname + u.search);
    else targets = ["http://", "http://www.", "https://", "https://www."].map((o) => o + bare + u.pathname + u.search);
  }
  const res = await pool(targets, 6, async (t) => {
    try {
      const url = toUrl(t);
      const r = await trace(url, { timeoutMs: 9000 });
      r.last.body?.cancel().catch(() => {});
      return { t: url.href, hops: r.hops, loop: r.loop, end: r.url.href, status: r.last.status, error: "" };
    } catch (err) {
      return { t, hops: [], loop: false, end: "", status: 0, error: err instanceof ToolInputError ? err.message : "No answer" };
    }
  });
  const items: CheckItem[] = [];
  const live = res.filter((r) => !r.error && !r.loop);
  if (single) {
    const ends = new Set(live.map((r) => r.end));
    if (live.length) items.push(ends.size === 1 ? { tone: "pass", label: "Every version ends at one address", detail: [...ends][0] } : { tone: "fail", label: `The versions end at ${ends.size} different addresses`, detail: [...ends].join(", "), fix: "Pick one version and send the others to it with a 301." });
    if (live.length && ![...ends].every((e) => e.startsWith("https:"))) items.push({ tone: "fail", label: "A version stays on http", fix: "Send http to https." });
    const down = res.filter((r) => r.error);
    if (down.length) items.push({ tone: "warn", label: `${down.length} version${down.length > 1 ? "s" : ""} did not answer`, detail: down.map((r) => r.t).join(", "), fix: "Add a DNS record and a certificate for it, then redirect it." });
  }
  const chain = live.filter((r) => r.hops.length > 2);
  const temp = live.filter((r) => r.hops.some((h) => [302, 303, 307].includes(h.status)));
  const dead = live.filter((r) => r.status >= 400);
  const loops = res.filter((r) => r.loop);
  if (loops.length) items.push({ tone: "fail", label: `${loops.length} redirect loop${loops.length > 1 ? "s" : ""}`, detail: loops.map((r) => r.t).join(", "), fix: "Two rules point at each other. Remove one." });
  if (dead.length) items.push({ tone: "fail", label: `${dead.length} address${dead.length > 1 ? "es end" : " ends"} on an error page`, detail: dead.map((r) => `${r.t} (${r.status})`).join(", "), fix: "Redirect to a page that exists." });
  items.push(chain.length ? { tone: "warn", label: `${chain.length} chain${chain.length > 1 ? "s" : ""} with more than one step`, detail: chain.map((r) => r.t).join(", "), fix: "Redirect straight to the last address." } : { tone: "pass", label: "No long redirect chains" });
  if (temp.length) items.push({ tone: "warn", label: `${temp.length} temporary redirect${temp.length > 1 ? "s" : ""} (302, 303 or 307)`, detail: temp.map((r) => r.t).join(", "), fix: "Use 301 or 308 if the move is for good." });
  const blocks: Block[] = [
    { kind: "checks", title: "What we found", items },
    { kind: "table", title: "Every step", columns: ["Start", "Steps", "Ends at", "Final status"], rows: res.map((r) => [r.t, r.error ? r.error : r.hops.map((h) => says(h.status)).join(" → "), r.end || "-", r.loop ? "Loop" : r.status ? says(r.status) : "-"]), csv: "redirects.csv" },
  ];
  const end = single && live[0] ? new URL(live[live.length - 1].end) : null;
  if (end && items.some((i) => i.tone === "fail" || i.tone === "warn") && end.protocol === "https:") {
    const bare = end.hostname.replace(/^www\./, "");
    const www = end.hostname.startsWith("www.");
    const esc = end.hostname.replace(/\./g, "\\.");
    blocks.push(
      { kind: "code", title: "Apache (.htaccess)", content: `RewriteEngine On\nRewriteCond %{HTTPS} off [OR]\nRewriteCond %{HTTP_HOST} !^${esc}$ [NC]\nRewriteRule ^(.*)$ https://${end.hostname}/$1 [R=301,L]`, note: "One step for http and www together. If a proxy or CDN handles HTTPS, set the rule there instead, or you can cause a loop." },
      { kind: "code", title: "NGINX", content: `server {\n  listen 80;\n  server_name ${bare} www.${bare};\n  return 301 https://${end.hostname}$request_uri;\n}\n\nserver {\n  listen 443 ssl;\n  server_name ${www ? bare : `www.${bare}`};\n  # ssl_certificate lines go here\n  return 301 https://${end.hostname}$request_uri;\n}` },
    );
  }
  const redirects = live.filter((r) => r.hops.length > 1).length;
  return {
    headline: single ? (items.some((i) => i.tone === "fail") ? "Your redirects need a fix" : "Your redirects work") : `${res.length} addresses checked`,
    sub: single ? "We tested the http, https and www versions of your address." : `${redirects} of them redirect.`,
    blocks,
  };
}

/* ── titles, density, TF*IDF ───────────────────────────────────────── */

export async function titleChecker(v: Record<string, string>): Promise<ToolResult> {
  const lines = v.urls.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean).slice(0, 10);
  if (!lines.length) throw new ToolInputError("Enter at least one address.");
  const kw = v.keyword?.trim() ?? "";
  const got = await pool(lines, 5, async (u) => {
    try {
      return { u, f: readFacts(await loadPage(u)) };
    } catch (err) {
      if (lines.length === 1) throw err;
      return { u, error: err instanceof Error ? err.message : "Could not read" };
    }
  });
  const okLen = (px: number, max: number, min: number) => (px === 0 ? "Missing" : px > max ? "Too long" : px < min ? "Short" : "Good");
  const first = got[0];
  if (got.length === 1 && "f" in first && first.f) {
    const f = first.f;
    const at = kw ? f.title.toLowerCase().indexOf(kw.toLowerCase()) : -1;
    const kwItems: CheckItem[] = kw
      ? [
          countPhrase(f.title, kw) ? { tone: "pass", label: "The keyword is in the title", detail: at <= 0 ? "At the very start." : `It starts at character ${at + 1}.` } : { tone: "fail", label: "The keyword is not in the title", fix: "Add it near the start." },
          countPhrase(f.description, kw) ? { tone: "pass", label: "The keyword is in the description" } : { tone: "warn", label: "The keyword is not in the description", fix: "Use it once, in a natural sentence." },
        ]
      : [];
    const meta = metaRules(f).filter((r) => /title|description/i.test(r.label));
    return {
      headline: `Title and description of ${f.host}`,
      data: { title: f.title, description: f.description, url: f.url },
      stats: [{ label: "Title", value: `${f.title.length} characters, ${titlePx(f.title)} px` }, { label: "Description", value: `${f.description.length} characters, ${descPx(f.description)} px` }],
      blocks: [snippet(f), { kind: "checks", title: "Checks", items: [...meta.map(({ tone, label, detail, fix }) => ({ tone, label, detail, fix })), ...kwItems, { tone: "info", label: "The H1 on the page", detail: f.headings.find((h) => h.level === 1)?.text || "None" }] }],
    };
  }
  return {
    headline: `${got.length} pages checked`,
    blocks: [
      {
        kind: "table",
        title: "Titles and descriptions",
        note: `A title fits in about ${TITLE_PX} px and a description in about ${DESC_PX} px on a computer.`,
        columns: ["Page", "Title", "Title length", "Description", "Description length", ...(kw ? ["Keyword in title"] : [])],
        rows: got.map((g) =>
          "f" in g && g.f
            ? [g.u, g.f.title || "-", `${g.f.title.length} · ${okLen(titlePx(g.f.title), TITLE_PX, 200)}`, g.f.description || "-", `${g.f.description.length} · ${okLen(descPx(g.f.description), DESC_PX, 350)}`, ...(kw ? [countPhrase(g.f.title, kw) ? "Yes" : "No"] : [])]
            : [g.u, ("error" in g && g.error) || "Could not read", "-", "-", "-", ...(kw ? ["-"] : [])],
        ),
        csv: "titles.csv",
      },
    ],
  };
}

async function textFrom(input: string): Promise<{ text: string; from: string }> {
  const t = input.trim();
  if (!/\s/.test(t) && /^(https?:\/\/)?[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(t)) {
    const f = readFacts(await loadPage(t));
    return { text: f.mainText, from: f.host + pathOf(f.url) };
  }
  return { text: t, from: "your text" };
}

export async function keywordDensity(v: Record<string, string>): Promise<ToolResult> {
  const { text, from } = await textFrom(v.text);
  const total = wordsOf(text).length;
  if (total < 20) throw new ToolInputError("There are fewer than 20 words to count. Paste more text, or try another page.");
  const wanted = (v.keywords ?? "").split(/[\n,]+/).map((s) => s.trim()).filter(Boolean).slice(0, 10);
  const pct = (n: number) => `${n.toFixed(1)}%`;
  const t = (size: 1 | 2 | 3, title: string): Block[] => {
    const rows = topPhrases(text, size, 15).map((p) => [p.phrase, String(p.count), pct(p.density)]);
    return rows.length ? [{ kind: "table", title, columns: ["Phrase", "Times", "Density"], rows, csv: `density-${size}.csv` }] : [];
  };
  const top = topPhrases(text, 1, 1)[0];
  return {
    headline: `${total.toLocaleString("en-US")} words in ${from}`,
    sub: top ? `The most used word is "${top.phrase}", ${pct(top.density)} of the text.` : undefined,
    blocks: [
      ...(wanted.length ? [{ kind: "table" as const, title: "Your keywords", columns: ["Keyword", "Times", "Density"], rows: wanted.map((k) => { const n = countPhrase(text, k); return [k, String(n), pct((n / total) * 100)]; }) }] : []),
      ...t(1, "Single words"),
      ...t(2, "Two-word phrases"),
      ...t(3, "Three-word phrases"),
    ],
  };
}

/** Shared by every article in English, so they say nothing about the topic. */
const PLAIN = new Set("include includes including needs add also another back best better big come different even every example find first follow full give good great help important keep know last learn less like look lot make makes making many may means might much must need new next often others part people place put read really right see set show simple start still sure take tell thing things think time today try two want way ways well without work working works year years yourself".split(" "));

export async function tfIdf(v: Record<string, string>): Promise<ToolResult> {
  const rivals = v.rivals.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean).slice(0, 8);
  if (rivals.length < 2) throw new ToolInputError("Add at least two competing pages, one per line.");
  const mine = readFacts(await loadPage(v.url));
  const got = await pool(rivals, 5, async (u) => {
    try {
      return { u, f: readFacts(await loadPage(u)) };
    } catch (err) {
      return { u, error: err instanceof Error ? err.message : "Could not read" };
    }
  });
  const read = got.flatMap((g) => ("f" in g && g.f && wordsOf(g.f.mainText).length > 80 ? [g.f] : []));
  const missed = got.filter((g) => !("f" in g && g.f && wordsOf(g.f.mainText).length > 80));
  if (read.length < 2) throw new ToolInputError(`We could read only ${read.length} of those pages. ${missed[0] && "error" in missed[0] ? missed[0].error : "The others have almost no text in their HTML."}`);
  const freq = (f: Facts) => {
    const m = new Map<string, number>();
    const n = wordsOf(f.mainText).length || 1;
    for (const size of [1, 2] as const) for (const p of topPhrases(f.mainText, size, 400)) m.set(p.phrase, (p.count / n) * 1000);
    return m;
  };
  const me = freq(mine);
  const them = read.map(freq);
  const terms = new Set(them.flatMap((m) => [...m.keys()]));
  const rows = [...terms]
    .map((term) => {
      const uses = them.map((m) => m.get(term) ?? 0);
      const df = uses.filter(Boolean).length;
      const avg = uses.reduce((a, b) => a + b, 0) / uses.length;
      return { term, df, avg, me: me.get(term) ?? (countPhrase(mine.mainText, term) * 1000) / (wordsOf(mine.mainText).length || 1), score: avg * (df / them.length) };
    })
    .filter((r) => r.df >= Math.max(2, Math.ceil(them.length / 2)) && !PLAIN.has(r.term) && !r.term.includes("'"))
    .sort((a, b) => b.score - a.score);
  const missing = rows.filter((r) => r.me === 0).slice(0, 25);
  const low = rows.filter((r) => r.me > 0 && r.me < r.avg / 2).slice(0, 15);
  const n = (x: number) => x.toFixed(1);
  const line = (r: (typeof rows)[number]) => [r.term, `${r.df} of ${them.length}`, n(r.avg), n(r.me)];
  const columns = ["Word or phrase", "Pages using it", "Their use per 1,000 words", "Yours"];
  return {
    headline: missing.length ? `${missing.length} words the other pages share and yours lacks` : "Your page covers the shared words",
    sub: `Compared with ${read.length} pages. Words that only one page uses are left out.`,
    stats: [{ label: "Your main text", value: `${wordsOf(mine.mainText).length.toLocaleString("en-US")} words` }, { label: "Their average", value: `${Math.round(read.reduce((s, f) => s + wordsOf(f.mainText).length, 0) / read.length).toLocaleString("en-US")} words` }],
    blocks: [
      ...(missed.length ? [{ kind: "note" as const, tone: "warn" as const, text: `We could not read: ${missed.map((m) => m.u).join(", ")}.` }] : []),
      ...(missing.length ? [{ kind: "table" as const, title: "Missing from your page", note: "Each one is a topic to think about, not a word to force in.", columns, rows: missing.map(line), csv: "missing-terms.csv" }] : []),
      ...(low.length ? [{ kind: "table" as const, title: "Used much less than theirs", columns, rows: low.map(line) }] : []),
      { kind: "table", title: "Most important shared words", columns, rows: rows.slice(0, 20).map(line) },
    ],
  };
}

/* ── speed and mobile ──────────────────────────────────────────────── */

export async function speedTest(v: Record<string, string>): Promise<ToolResult> {
  const page = await loadPage(v.url);
  const second = await load(new URL(page.url)).catch(() => page);
  const f = readFacts(page);
  const ttfb = Math.min(page.ttfb, second.ttfb);
  const $files = [...new Set([...page.html.matchAll(/<(?:script|img)[^>]+?src=["']([^"']+)["']/gi), ...page.html.matchAll(/<link[^>]+rel=["']?stylesheet["']?[^>]*href=["']([^"']+)["']/gi)].map((m) => m[1]))]
    .flatMap((s) => {
      try {
        const u = new URL(s.replace(/&amp;/g, "&"), page.url);
        return /^https?:/.test(u.protocol) ? [u] : [];
      } catch {
        return [];
      }
    })
    .slice(0, 40);
  const files = await pool($files, 10, async (u) => {
    try {
      const t = await trace(u, { timeoutMs: 7000 });
      const len = Number(t.last.headers.get("content-length") ?? 0);
      const type = (t.last.headers.get("content-type") ?? "").split(";")[0];
      const cache = t.last.headers.get("cache-control") ?? "";
      let bytes = len;
      if (!bytes) bytes = (await t.last.arrayBuffer().catch(() => new ArrayBuffer(0))).byteLength;
      else t.last.body?.cancel().catch(() => {});
      return { url: t.url.href, bytes, type, cached: /max-age=(?!0\b)\d{4,}|immutable/.test(cache) };
    } catch {
      return null;
    }
  });
  const ok = files.filter((x): x is NonNullable<typeof x> => x !== null);
  const sum = ok.reduce((s, x) => s + x.bytes, 0) + page.bytes;
  const big = ok.filter((x) => x.type.startsWith("image/") && x.bytes > 250_000);
  const unsized = f.images.filter((i) => !i.sized).length;
  const lazy = f.images.filter((i) => i.lazy).length;
  const uncached = ok.filter((x) => !x.cached).length;
  const items = [
    rule(10, ttfb < 600 ? "pass" : ttfb < 1500 ? "warn" : "fail", `First answer in ${ttfb} ms`, "Best of two visits from our server.", "Cache pages, use a CDN, or move to faster hosting."),
    rule(8, sum < 2_000_000 ? "pass" : sum < 5_000_000 ? "warn" : "fail", `About ${kb(sum)} to load`, `The HTML and ${ok.length} files named in it. Files added later by scripts are not counted.`, "Shrink the biggest files in the table below."),
    rule(6, f.blockingScripts === 0 ? "pass" : f.blockingScripts < 4 ? "warn" : "fail", f.blockingScripts ? `${f.blockingScripts} scripts hold up the page` : "No scripts hold up the page", undefined, "Add defer or async to scripts in the head."),
    rule(5, big.length ? "warn" : "pass", big.length ? `${big.length} images over 250 KB` : "No very large images", undefined, "Resize them and save as WebP or AVIF."),
    rule(4, unsized > 2 ? "warn" : "pass", unsized ? `${unsized} images without a set size` : "Images have a set size", undefined, "Add width and height, so the page does not jump while loading."),
    rule(3, f.images.length > 8 && !lazy ? "warn" : "pass", lazy ? `${lazy} images wait until they are needed` : f.images.length > 8 ? "All images load at once" : "Few images to load", undefined, 'Add loading="lazy" to images further down. Not to the first one.'),
    rule(4, page.headers["content-encoding"] ? "pass" : "warn", page.headers["content-encoding"] ? `Compressed (${page.headers["content-encoding"]})` : "The HTML is not compressed", undefined, "Turn on brotli or gzip."),
    rule(3, uncached > ok.length / 2 && ok.length > 3 ? "warn" : "pass", uncached > ok.length / 2 && ok.length > 3 ? `${uncached} of ${ok.length} files are not kept by the browser` : "Files are kept for the next visit", undefined, "Send a long Cache-Control time for files that rarely change."),
    rule(3, page.hops.length < 3 ? "pass" : "warn", page.hops.length < 3 ? "No slow redirect chain" : `${page.hops.length - 1} redirects first`, undefined, "Link to the final address."),
  ];
  const score = scoreOf(items);
  return {
    headline: `Speed basics for ${f.host}`,
    sub: score >= 85 ? "Light and quick to answer." : score >= 60 ? "Usable. The items below will make it faster." : "Heavy or slow. Start with the red items.",
    score,
    stats: [{ label: "First answer", value: `${ttfb} ms` }, { label: "Weight", value: kb(sum) }, { label: "Scripts", value: String(f.scripts) }, { label: "Images", value: String(f.images.length) }],
    blocks: [
      toChecks("What slows it down", items),
      { kind: "table", title: "Largest files", columns: ["File", "Type", "Size"], rows: [...ok].sort((a, b) => b.bytes - a.bytes).slice(0, 12).map((x) => [x.url, x.type || "-", kb(x.bytes)]) },
      { kind: "note", tone: "info", text: `This is a check from a server, not from a phone. For Google's own Core Web Vitals, open https://pagespeed.web.dev/analysis?url=${encodeURIComponent(page.url)}` },
    ],
  };
}

const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36 (compatible; Prominelle/1.0; +https://prominelle.com)";

export async function mobileTest(v: Record<string, string>): Promise<ToolResult> {
  const [page, desk] = await Promise.all([loadPage(v.url, { ua: PHONE }), loadPage(v.url)]);
  const f = readFacts(page);
  const d = readFacts(desk);
  const vp = f.viewport.toLowerCase().replace(/\s/g, "");
  const css = [...page.html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");
  const wide = [...page.html.matchAll(/<(?:table|div|section|main|body)[^>]*?(?:\swidth=["'](\d{3,4})["']|style=["'][^"']*?(?:^|;|["'\s])(?:min-)?width:\s*(\d{3,4})px)/gi)].filter((m) => Number(m[1] ?? m[2]) > 480).length;
  const small = (css.match(/font-size:\s*(?:[0-9]|1[01])px/g) ?? []).length + (page.html.match(/style=["'][^"']*font-size:\s*(?:[0-9]|1[01])px/g) ?? []).length;
  const plugin = /<(object|embed)[^>]+(flash|\.swf|silverlight)/i.test(page.html);
  const gap = d.words ? Math.abs(f.words - d.words) / d.words : 0;
  const resp = f.images.length ? (page.html.match(/<img[^>]+srcset=/gi) ?? []).length + (page.html.match(/<picture/gi) ?? []).length : 0;
  const items = [
    f.viewport
      ? rule(12, vp.includes("width=device-width") ? "pass" : "fail", vp.includes("width=device-width") ? "The page fits the screen width" : "The viewport has a fixed width", f.viewport, "Use width=device-width, initial-scale=1.")
      : rule(12, "fail", "No viewport tag", "Phones will show the desktop page, very small.", 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.'),
    rule(5, /user-scalable=(no|0)|maximum-scale=1(\.0)?(,|$)/.test(vp) ? "fail" : "pass", /user-scalable=(no|0)|maximum-scale=1(\.0)?(,|$)/.test(vp) ? "Zooming is switched off" : "Visitors can zoom", undefined, "Remove user-scalable=no and maximum-scale=1."),
    rule(7, wide ? "warn" : "pass", wide ? `${wide} blocks have a fixed width over 480 px` : "No fixed wide blocks in the HTML", undefined, "Use max-width or percentages, so nothing slides off the screen."),
    rule(4, small ? "warn" : "pass", small ? `${small} places use text under 12 px` : "No tiny text in the page's own styles", "We read styles inside the HTML, not separate CSS files.", "Use 16 px for body text."),
    rule(6, gap > 0.3 ? "warn" : "pass", gap > 0.3 ? "Phones get a different amount of text" : "Phones get the same text as computers", `Phone: ${f.words} words. Computer: ${d.words} words.`, "Google reads the phone version. Put all important text there."),
    rule(4, plugin ? "fail" : "pass", plugin ? "Uses a plugin phones can't run" : "No old plugins", undefined, "Replace it with normal HTML or video."),
    f.images.length ? rule(3, resp ? "pass" : "warn", resp ? "Images come in several sizes" : "Images come in one size only", undefined, "Add srcset, so phones load smaller files.") : rule(0, "info", "No images on the page"),
  ];
  const score = scoreOf(items);
  return {
    headline: items[0].tone === "fail" ? `${f.host} is not ready for phones` : items.some((i) => i.tone !== "pass" && i.tone !== "info") ? `${f.host} works on phones, with things to fix` : `${f.host} looks ready for phones`,
    sub: "We read the page as a phone and checked the code behind it.",
    score,
    blocks: [toChecks("Phone checks", items)],
  };
}
