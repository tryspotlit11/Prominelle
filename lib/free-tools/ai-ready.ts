/* Tools about how AI reads a site. They read public files and HTML only, and
   never claim that a good result makes an AI name the brand. */

import * as cheerio from "cheerio";
import robotsParser from "robots-parser";
import { BOT_REGISTRY } from "@/lib/audit/bots";
import { ToolInputError, load, loadPage, pool, toUrl } from "./http";
import { readFacts } from "./page";
import { scoreOf } from "./seo";
import { sentencesOf, wordsOf } from "./text";
import type { CheckItem, Tone, ToolResult } from "./types";

type Rule = CheckItem & { w: number };
const rule = (w: number, tone: Tone, label: string, detail?: string, fix?: string): Rule => ({ w, tone, label, detail, ...(fix && tone !== "pass" ? { fix } : {}) });
const clean = (items: Rule[]): CheckItem[] => items.map(({ tone, label, detail, fix }) => ({ tone, label, detail, fix }));
const bot = (n: string) => BOT_REGISTRY.find((b) => b.name === n)!;
const ANSWER = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot", "Googlebot", "Bingbot"];

export async function agentReadiness(v: Record<string, string>): Promise<ToolResult> {
  const home = toUrl(v.url);
  const page = await loadPage(new URL("/", home));
  const at = (p: string) => load(new URL(p, page.url), { max: 400_000, timeoutMs: 7000 }).catch(() => null);
  const [robots, llms, sitemap, missing, md, mcp, card] = await Promise.all([
    at("/robots.txt"), at("/llms.txt"), at("/sitemap.xml"), at(`/no-such-page-${Date.now().toString(36)}`), at("/index.md"), at("/.well-known/mcp.json"), at("/.well-known/agent-card.json"),
  ]);
  const visits = await pool(ANSWER, 6, async (n) => ({ n, s: await load(new URL(page.url), { ua: bot(n).ua, max: 50_000, timeoutMs: 8000 }).then((r) => r.status).catch(() => 0) }));
  const f = readFacts(page);
  const $ = cheerio.load(page.html);
  const plain = (r: typeof robots) => Boolean(r?.ok && r.html.trim() && !/^\s*<(!doctype|html)/i.test(r.html));
  const rtxt = plain(robots) ? robots!.html : "";
  const rp = robotsParser(new URL("/robots.txt", page.url).href, rtxt);
  const shut = rtxt ? ANSWER.filter((n) => rp.isAllowed(page.url, n) === false) : [];
  const refused = visits.filter((x) => [401, 403, 406, 429, 451, 503].includes(x.s)).map((x) => x.n);
  const smRobots = rtxt.match(/^\s*sitemap:\s*(\S+)/im)?.[1];
  const sm = smRobots ?? (sitemap?.ok && /<(urlset|sitemapindex)/i.test(sitemap.html) ? sitemap.url : "");
  const link = (re: RegExp) => f.links.find((l) => l.internal && (re.test(l.text) || re.test(new URL(l.href).pathname)));
  const controls = $("input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea").toArray();
  const named = controls.filter((el) => {
    const a = el.attribs;
    return a["aria-label"] || a["aria-labelledby"] || a.title || (a.id && $("label").toArray().some((l) => l.attribs.for === a.id)) || $(el).closest("label").length;
  }).length;
  const buttons = $("button, [role=button]").toArray();
  const mute = buttons.filter((b) => !$(b).text().trim() && !b.attribs["aria-label"] && !b.attribs.title && !$(b).find("img[alt]:not([alt='']), svg title").length).length;
  const org = f.schemaRaw.find((s) => [s["@type"]].flat().some((t) => /Organization|LocalBusiness|Corporation|Store|SoftwareApplication|WebSite/.test(String(t))));
  const mailTel = /href=["'](mailto|tel):/i.test(page.html);
  const price = link(/pricing|plans|prices|shop|store|products?|menu/i);
  const act = link(/sign ?up|register|get started|try|buy|book|demo|order|contact|quote|start/i);

  const levels: { title: string; items: Rule[] }[] = [
    { title: "1. Reachable", items: [
      rule(10, refused.length ? "fail" : "pass", refused.length ? `Your server refuses ${refused.join(", ")}` : "Your server answers the AI search bots", refused.length ? undefined : ANSWER.join(", "), "Look in your firewall or CDN for a rule that blocks bots."),
      rule(10, shut.length ? "fail" : "pass", shut.length ? `robots.txt shuts out ${shut.join(", ")}` : "robots.txt lets them in", undefined, "Remove the Disallow rule for the bots you want."),
      rule(6, page.url.startsWith("https:") ? "pass" : "fail", page.url.startsWith("https:") ? "Uses HTTPS" : "Does not use HTTPS", undefined, "Install a certificate."),
      rule(4, page.ttfb < 1000 ? "pass" : page.ttfb < 2500 ? "warn" : "fail", `Answers in ${page.ttfb} ms`, undefined, "Agents give up on slow pages. Add caching."),
      rule(3, missing && [404, 410].includes(missing.status) ? "pass" : "warn", missing && [404, 410].includes(missing.status) ? "Missing pages say 404" : "Missing pages do not say 404", missing ? `A made-up address returned ${missing.status}.` : undefined, "Return status 404 for pages that don't exist, so agents know."),
    ] },
    { title: "2. Findable", items: [
      rule(4, rtxt ? "pass" : "warn", rtxt ? "robots.txt exists" : "No robots.txt", undefined, "Add one, even if it allows everything."),
      rule(6, sm ? "pass" : "fail", sm ? "Sitemap found" : "No sitemap found", sm || undefined, "Publish /sitemap.xml and name it in robots.txt."),
      rule(8, f.noindex ? "fail" : "pass", f.noindex ? "The homepage is set to noindex" : "The homepage may be indexed", undefined, "Remove noindex."),
      rule(5, f.links.filter((l) => l.internal).length >= 5 ? "pass" : "fail", `${f.links.filter((l) => l.internal).length} normal links to your pages`, undefined, "Use real <a href> links. Agents may not click script buttons."),
      rule(3, f.canonical ? "pass" : "warn", f.canonical ? "Canonical address set" : "No canonical address", undefined, "Add a canonical link."),
      rule(2, plain(llms) ? "pass" : "info", plain(llms) ? "llms.txt found" : "No llms.txt", plain(llms) ? undefined : "Optional. Few AI apps say they use it today."),
    ] },
    { title: "3. Readable", items: [
      rule(10, f.words >= 200 ? "pass" : f.words >= 60 ? "warn" : "fail", `${f.words.toLocaleString("en-US")} words without running JavaScript`, undefined, "Most AI bots do not run scripts. Put your text in the HTML."),
      rule(5, f.headings.some((h) => h.level === 1 && h.text) ? "pass" : "fail", f.headings.some((h) => h.level === 1 && h.text) ? "Has an H1" : "No H1", f.headings.find((h) => h.level === 1)?.text, "Say what you are in the H1."),
      rule(3, f.hasMain ? "pass" : "warn", f.hasMain ? "Main content is marked" : "Main content is not marked", undefined, "Wrap the page's content in <main>."),
      rule(3, f.nosnippet ? "fail" : "pass", f.nosnippet ? "The page forbids quoting" : "The page may be quoted", undefined, "Remove nosnippet or max-snippet:0."),
      rule(3, f.images.filter((i) => i.alt === null).length > f.images.length / 4 ? "warn" : "pass", f.images.length ? `${f.images.filter((i) => i.alt !== null).length} of ${f.images.length} images have an alt attribute` : "No images to describe", undefined, "Describe useful images in alt text."),
      rule(2, f.lang ? "pass" : "warn", f.lang ? "Language is set" : "Language is not set", undefined, "Add a lang attribute to <html>."),
    ] },
    { title: "4. Understandable", items: [
      rule(6, org ? "pass" : "fail", org ? "Structured data says who you are" : "No structured data about the company", f.schemaTypes.slice(0, 6).join(", ") || undefined, "Add Organization JSON-LD. Our free schema generator writes it."),
      rule(3, org && org.sameAs ? "pass" : "warn", org && org.sameAs ? "Linked to your other profiles" : "Not linked to your other profiles", undefined, "List your LinkedIn, review and social pages in sameAs."),
      rule(5, f.description ? "pass" : "fail", f.description ? "One-line description set" : "No meta description", f.description || undefined, "Write one plain sentence: what it is and who it is for."),
      rule(4, link(/about|company|team|story/i) ? "pass" : "warn", link(/about|company|team|story/i) ? "About page linked" : "No About page linked", undefined, "Link an About page with plain facts."),
      rule(2, f.schemaErrors ? "fail" : "pass", f.schemaErrors ? "Structured data is broken" : "Structured data can be parsed", undefined, "Fix the JSON syntax."),
    ] },
    { title: "5. Usable", items: [
      rule(5, price ? "pass" : "warn", price ? "Prices or products are linked" : "No link to prices or products", price?.href, "Link a page with your prices as text."),
      rule(5, act ? "pass" : "warn", act ? "The next step is a normal link" : "No clear next step", act ? `"${act.text || act.href}"` : undefined, "Link to sign up, book, buy or contact."),
      rule(3, mailTel || link(/contact|support|help/i) ? "pass" : "warn", mailTel || link(/contact|support|help/i) ? "A way to contact you" : "No contact link", undefined, "Link a contact page or an email address."),
      controls.length ? rule(4, named === controls.length ? "pass" : named >= controls.length / 2 ? "warn" : "fail", `${named} of ${controls.length} form fields have a name`, undefined, "Give each field a <label>. Placeholders do not count.") : rule(0, "info", "No form fields on the homepage"),
      buttons.length ? rule(4, mute ? "warn" : "pass", mute ? `${mute} buttons have no name` : "Every button has a name", undefined, "Add text or an aria-label.") : rule(0, "info", "No buttons on the homepage"),
      rule(0, "info", mcp?.ok && /^\s*\{/.test(mcp.html) ? "MCP file found" : "No MCP file", "New and optional. It lets agents use your product directly."),
      rule(0, "info", card?.ok && /^\s*\{/.test(card.html) ? "Agent card found" : "No agent card", "New and optional."),
      rule(0, "info", plain(md) ? "Markdown copy of the homepage found" : "No Markdown copy of the homepage", "Optional."),
    ] },
  ];
  const score = scoreOf(levels.flatMap((l) => l.items));
  const firstBad = levels.find((l) => l.items.some((i) => i.tone === "fail"));
  return {
    headline: `AI readiness of ${f.host}`,
    sub: firstBad ? `Start with level ${firstBad.title.toLowerCase().replace(". ", ": ")}. The levels above it depend on it.` : "No blocking problem found at any level.",
    score,
    stats: levels.map((l) => ({ label: l.title.slice(3), value: `${scoreOf(l.items)}%` })),
    blocks: levels.map((l) => ({ kind: "checks" as const, title: l.title, items: clean(l.items) })),
  };
}

export async function crawlerSimulator(v: Record<string, string>): Promise<ToolResult> {
  const name = BOT_REGISTRY.some((b) => b.name === v.bot) ? v.bot : "OAI-SearchBot";
  const url = toUrl(v.url);
  const [page, normal, robots] = await Promise.all([load(url, { ua: bot(name).ua }), load(url).catch(() => null), load(new URL("/robots.txt", url), { max: 400_000, timeoutMs: 7000 }).catch(() => null)]);
  const rtxt = robots?.ok && !/^\s*</.test(robots.html) ? robots.html : "";
  const allowed = robotsParser(new URL("/robots.txt", url).href, rtxt).isAllowed(page.url, name) ?? true;
  if (!page.ok) {
    return {
      headline: `${name} gets no page (HTTP ${page.status})`,
      sub: normal?.ok ? "Our normal visit did work, so the server treats this bot differently." : "Our normal visit failed too.",
      blocks: [{ kind: "note", tone: "fail", text: "Check your firewall, CDN or bot protection. Some sites let in only visits from the bot's real addresses, and a test like this one can't copy those." }],
    };
  }
  const f = readFacts(page);
  const empty = /<div[^>]+id=["'](root|app|__next|__nuxt)["'][^>]*>\s*<\/div>/i.test(page.html);
  const items: CheckItem[] = [
    allowed ? { tone: "pass", label: `robots.txt lets ${name} read this page` } : { tone: "fail", label: `robots.txt tells ${name} to stay away`, fix: "A polite bot stops here, before it sees anything below." },
    f.words >= 200 ? { tone: "pass", label: `${f.words.toLocaleString("en-US")} words arrive` } : { tone: f.words >= 50 ? "warn" : "fail", label: `Only ${f.words} words arrive`, detail: empty ? "The page is an empty shell that JavaScript fills in later." : undefined, fix: "Render the text on the server." },
    f.noindex ? { tone: "fail", label: "The page says noindex" } : { tone: "pass", label: "The page may be indexed" },
    f.nosnippet ? { tone: "fail", label: "The page forbids quoting", fix: "Remove nosnippet." } : { tone: "pass", label: "The page may be quoted" },
    { tone: "info", label: `${f.links.length} links and ${f.images.length} images seen` },
  ];
  const body = f.mainText;
  return {
    headline: f.words >= 200 && allowed ? `${name} can read this page` : `${name} has trouble with this page`,
    sub: `We sent its name to your server and ran no JavaScript. Most AI bots don't run any.`,
    stats: [{ label: "HTTP status", value: String(page.status) }, { label: "Words", value: f.words.toLocaleString("en-US") }, { label: "Answer time", value: `${page.ttfb} ms` }],
    blocks: [
      { kind: "checks", title: "What happened", items },
      { kind: "list", title: "Headings it sees", items: f.headings.slice(0, 40).map((h) => `H${h.level}  ${h.text || "(empty)"}`) },
      { kind: "text", title: "Text it sees", note: body.length > 6000 ? "The first 6,000 characters of the main text. If something important is missing here, a bot misses it too." : "If something important is missing here, a bot misses it too.", content: body.slice(0, 6000) || "Nothing" },
    ],
  };
}

export async function contentChecker(v: Record<string, string>): Promise<ToolResult> {
  const page = await loadPage(v.url);
  const f = readFacts(page);
  const words = wordsOf(f.mainText).length;
  if (words < 80) throw new ToolInputError(`We can read only ${words} words of main text on this page. It may need JavaScript, which most AI bots don't run.`);
  const q = f.headings.filter((h) => h.level > 1 && (/\?\s*$/.test(h.text) || /^(how|what|why|when|where|which|who|can|is|are|do|does|should)\b/i.test(h.text)));
  const subs = f.headings.filter((h) => h.level === 2 || h.level === 3);
  const { intro } = f;
  const introWords = wordsOf(intro).length;
  const sentences = sentencesOf(f.mainText);
  const avg = sentences.length ? words / sentences.length : 0;
  const numbers = (f.mainText.match(/(?:[$€£]\s?)?\d[\d,.]*\s?(?:%|percent|million|billion|k\b|x\b|hours?|days?|years?|minutes?)|[$€£]\s?\d[\d,.]*/gi) ?? []).length;
  const out = f.links.filter((l) => !l.internal && !/(facebook|twitter|x|linkedin|instagram|youtube|tiktok|pinterest)\.com$/.test(new URL(l.href).hostname.replace(/^www\./, ""))).length;
  const date = f.schemaRaw.map((s) => String(s.dateModified ?? s.datePublished ?? "")).find((s) => /^\d{4}-\d{2}/.test(s)) ?? page.html.match(/article:(?:modified|published)_time["'][^>]*content=["']([^"']+)/i)?.[1] ?? page.html.match(/<time[^>]+datetime=["']([^"']+)/i)?.[1] ?? "";
  const age = date ? (Date.now() - +new Date(date)) / 86_400_000 : NaN;
  const author = f.schemaRaw.some((s) => s.author) || /rel=["']author["']|class=["'][^"']*\b(author|byline)\b/i.test(page.html);
  const longP = f.paragraphs.filter((p) => wordsOf(p).length > 90).length;
  const vague = (f.mainText.match(/\b(cutting[- ]edge|world[- ]class|revolutionary|game[- ]chang\w+|next[- ]generation|seamless\w*|best[- ]in[- ]class|innovative|unparalleled|state[- ]of[- ]the[- ]art)\b/gi) ?? []).length;
  const answer: Rule[] = [
    rule(8, introWords ? (introWords <= 70 ? "pass" : "warn") : "fail", introWords ? `The first paragraph has ${introWords} words` : "No opening paragraph found", intro ? `"${intro.slice(0, 160)}${intro.length > 160 ? "…" : ""}"` : undefined, "Answer the page's main question in the first 40 to 60 words."),
    rule(6, q.length >= 2 ? "pass" : q.length ? "warn" : "fail", `${q.length} heading${q.length === 1 ? "" : "s"} written as a question`, q.slice(0, 4).map((h) => h.text).join(" · ") || undefined, "Use the questions people ask as your H2 headings."),
    rule(5, subs.length && words / subs.length < 350 ? "pass" : "warn", subs.length ? `One subheading for every ${Math.round(words / subs.length)} words` : "No subheadings", undefined, "Give each answer its own short section."),
    rule(4, f.lists > 1 || f.tables ? "pass" : "warn", f.tables ? `${f.tables} table${f.tables === 1 ? "" : "s"} on the page` : f.lists > 1 ? "Lists on the page" : "No list or table", undefined, "Use a list for steps and a table to compare things."),
  ];
  const proof: Rule[] = [
    rule(6, numbers >= 5 ? "pass" : numbers ? "warn" : "fail", `${numbers} exact figures (prices, percents, times)`, undefined, "Replace words like \"fast\" or \"cheap\" with the real number."),
    rule(5, out >= 2 ? "pass" : out ? "warn" : "fail", `${out} link${out === 1 ? "" : "s"} to outside sources`, undefined, "Link the source of each fact that is not your own."),
    rule(4, vague === 0 ? "pass" : vague < 4 ? "warn" : "fail", vague ? `${vague} empty sales word${vague > 1 ? "s" : ""}` : "No empty sales words", undefined, "Words like \"cutting-edge\" say nothing that can be quoted."),
  ];
  const trust: Rule[] = [
    rule(4, author ? "pass" : "warn", author ? "Author is named" : "No author found", undefined, "Name the writer and say why they know the subject."),
    rule(5, !date ? "fail" : age < 365 ? "pass" : "warn", date ? `Dated ${date.slice(0, 10)}` : "No date found", undefined, date ? "Review the page and change the date only if the words change." : "Show when it was last updated, on the page and in the JSON-LD."),
    rule(3, f.schemaTypes.length ? "pass" : "warn", f.schemaTypes.length ? "Structured data found" : "No structured data", f.schemaTypes.slice(0, 6).join(", ") || undefined, "Add Article or Product JSON-LD."),
    rule(6, f.nosnippet || f.noindex ? "fail" : "pass", f.nosnippet || f.noindex ? "The page blocks indexing or quoting" : "The page may be indexed and quoted", undefined, "Remove noindex and nosnippet."),
  ];
  const ease: Rule[] = [
    rule(4, avg <= 20 ? "pass" : avg <= 27 ? "warn" : "fail", `${avg.toFixed(0)} words in an average sentence`, undefined, "Aim for under 20. Split long sentences."),
    rule(3, longP ? "warn" : "pass", longP ? `${longP} paragraphs over 90 words` : "Paragraphs are short", undefined, "Keep one idea in each paragraph."),
  ];
  const groups = [["Direct answers", answer], ["Facts and sources", proof], ["Trust", trust], ["Easy to read", ease]] as const;
  const score = scoreOf(groups.flatMap(([, i]) => i));
  return {
    headline: "How easy this page is to quote",
    sub: `${f.host}, ${words.toLocaleString("en-US")} words of main text.`,
    score,
    stats: groups.map(([t, i]) => ({ label: t, value: `${scoreOf(i)}%` })),
    blocks: groups.map(([t, i]) => ({ kind: "checks" as const, title: t, items: clean(i) })),
  };
}

export async function robotsTester(v: Record<string, string>): Promise<ToolResult> {
  const lines = v.urls.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean).slice(0, 50);
  if (!lines.length) throw new ToolInputError("Enter at least one address.");
  const first = toUrl(lines[0]);
  const res = await load(new URL("/robots.txt", first), { max: 600_000 });
  const html = /^\s*<(!doctype|html)/i.test(res.html);
  const raw = res.ok && !html ? res.html : "";
  const agent = v.bot && v.bot !== "All main bots" ? v.bot : "";
  const names = agent ? [agent] : ["Googlebot", "Bingbot", "OAI-SearchBot", "GPTBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Google-Extended"];
  const src = raw.split(/\r?\n/);
  const rp = robotsParser(new URL("/robots.txt", first).href, raw);
  const urls = lines.flatMap((l) => {
    const u = toUrl(l);
    return u.hostname === first.hostname ? [u.href] : [];
  });
  const rows = urls.flatMap((u) =>
    names.map((n) => {
      const ok = rp.isAllowed(u, n) ?? true;
      const line = raw ? rp.getMatchingLineNumber(u, n) : -1;
      return [new URL(u).pathname + new URL(u).search, n, ok ? "Allowed" : "Blocked", line && line > 0 ? `Line ${line}: ${src[line - 1]?.trim() ?? ""}` : "No rule matches"];
    }),
  );
  const KNOWN = /^(user-agent|allow|disallow|sitemap|crawl-delay|host|clean-param|content-signal|noindex|request-rate|visit-time)$/i;
  const items: CheckItem[] = [];
  if (!raw) items.push(res.status === 404 || html ? { tone: "warn", label: html ? "/robots.txt opens a normal web page, not a text file" : "No robots.txt", detail: "Without the file, every bot may read everything.", fix: "Add a plain text file at /robots.txt." } : { tone: res.status >= 500 ? "fail" : "warn", label: `/robots.txt answered with HTTP ${res.status}`, fix: res.status >= 500 ? "Google may stop crawling the site while this file gives a server error." : "Make the file public." });
  else {
    const bad = src.map((l, i) => ({ l: l.replace(/#.*/, "").trim(), i: i + 1 })).filter(({ l }) => l && !KNOWN.test(l.split(":")[0].trim()));
    items.push(bad.length ? { tone: "fail", label: `${bad.length} line${bad.length > 1 ? "s" : ""} bots can't read`, detail: bad.slice(0, 5).map((b) => `Line ${b.i}: ${b.l.slice(0, 60)}`).join(" · "), fix: "Each line needs a known word, a colon and a value." } : { tone: "pass", label: "Every line is written correctly" });
    if (src.some((l) => /^\s*noindex\s*:/i.test(l))) items.push({ tone: "warn", label: "noindex inside robots.txt does nothing", fix: "Use a robots meta tag on the page instead." });
    const sm = rp.getSitemaps();
    items.push(sm.length ? { tone: "pass", label: `${sm.length} sitemap${sm.length > 1 ? "s" : ""} listed`, detail: sm.slice(0, 3).join(", ") } : { tone: "warn", label: "No sitemap listed", fix: "Add a line: Sitemap: https://yourdomain.com/sitemap.xml" });
    if (res.bytes > 500_000) items.push({ tone: "warn", label: "The file is over 500 KB", fix: "Google ignores what comes after the first 500 KB." });
  }
  const blocked = rows.filter((r) => r[2] === "Blocked").length;
  return {
    headline: blocked ? `${blocked} of ${rows.length} tests are blocked` : "Nothing you tested is blocked",
    sub: `${first.hostname}. ${urls.length < lines.length ? "Addresses on other domains were left out. " : ""}`.trim(),
    blocks: [
      { kind: "table", title: "Who may open what", columns: ["Page", "Bot", "Result", "Because of"], rows, csv: "robots-test.csv" },
      { kind: "checks", title: "The file itself", items },
      ...(raw ? [{ kind: "code" as const, title: "Your robots.txt", content: raw.slice(0, 12_000) }] : []),
    ],
  };
}
