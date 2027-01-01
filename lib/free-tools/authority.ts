/* Link authority, popularity and brand authority. No paid data: the numbers
   come from Common Crawl's web graph and Google's Chrome UX Report, packed
   into data/domains.bin by scripts/build-domain-data.mjs, plus open APIs. */

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ToolInputError, getJson, load, loadPage, pool, rootDomain, toHost, toUrl } from "./http";
import { readFacts } from "./page";
import type { Block, CheckItem, Tone, ToolResult } from "./types";

/** Change these together with domains.bin. */
export const DATA = { links: "October to December 2026", linkTotal: 126_131_366, kept: "2.3 million", chrome: "the current monthly list" };

const BUCKETS = [0, 1000, 5000, 10000, 50000, 100000, 500000, 1000000];
export type Standing = { domain: string; rank: number | null; bucket: number | null };

let file: Promise<Buffer> | null = null;
const data = () => (file ??= readFile(path.join(process.cwd(), "lib/free-tools/data/domains.bin")).catch((e) => ((file = null), Promise.reject(e))));
const key = (d: string) => Math.floor(createHash("sha1").update(d).digest().readUIntBE(0, 5) / 32);

/** One pass through the file answers any number of domains (about 20 ms). */
export async function standings(domains: string[]): Promise<Standing[]> {
  const buf = await data();
  const want = new Map<number, number>();
  for (const d of domains) want.set(key(d), 0);
  let k = 0;
  let found = 0;
  for (let i = 0; i < buf.length && found < want.size; i += 2) {
    let n = 0;
    let m = 1;
    while (buf[i] >= 128) (n += (buf[i++] & 127) * m), (m *= 128);
    k += n + buf[i++] * m;
    if (want.has(k)) want.set(k, buf[i] * 256 + buf[i + 1]), found++;
  }
  return domains.map((domain) => {
    const two = want.get(key(domain)) ?? 0;
    const q = two >> 3;
    return { domain, rank: q ? Math.max(1, Math.round(Math.exp((q - 1) / 430))) : null, bucket: BUCKETS[two & 7] || null };
  });
}

const SHARED = /\.(github\.io|vercel\.app|netlify\.app|pages\.dev|web\.app|blogspot\.com|wordpress\.com|myshopify\.com|wixsite\.com|webflow\.io|substack\.com|herokuapp\.com)$/;

/** A host like shop.example.com belongs to example.com, unless the list knows it. */
export async function standing(host: string): Promise<Standing> {
  const h = host.replace(/^www\./, "");
  /* name.vercel.app is not vercel.app */
  const root = SHARED.test(h) ? h : rootDomain(h);
  const [own, main] = await standings([h, root]);
  return own.rank || own.bucket ? own : main;
}

/** 100 = the best linked domain on the web, 0 = the last of 126 million. */
export const scoreOfRank = (rank: number) => Math.max(1, Math.round(100 * (1 - Math.log(rank) / Math.log(DATA.linkTotal))));
const nice = (n: number) => {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1);
  return (Math.round(n / step) * step).toLocaleString("en-US");
};
const word = (s: number) => (s >= 60 ? "Very strong" : s >= 45 ? "Strong" : s >= 35 ? "Solid" : s >= 25 ? "Growing" : "Early");
const hosts = (text: string, max: number) => {
  const list = [...new Set(text.split(/[\n,\s]+/).filter(Boolean).map((x) => toHost(x).replace(/^www\./, "")))];
  if (!list.length) throw new ToolInputError("Write at least one domain.");
  return list.slice(0, max);
};
const popular = (b: number | null) => (b ? `Top ${b.toLocaleString("en-US")}` : "Not in the top 1 million");

export async function websiteAuthority(v: Record<string, string>): Promise<ToolResult> {
  const list = hosts(v.domains, 10);
  const all = await Promise.all(list.map(standing));
  const rows = all.map((s) => ({ ...s, score: s.rank ? scoreOfRank(s.rank) : null }));
  const first = rows[0];
  const sorted = [...rows].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const blocks: Block[] = [];
  if (rows.length > 1) {
    blocks.push({ kind: "table", title: "Side by side", columns: ["Domain", "Authority", "Level", "Place by links", "Popularity in Chrome"], rows: sorted.map((r) => [r.domain, r.score ? String(r.score) : "No score", r.score ? word(r.score) : "New or few links", r.rank ? `About #${nice(r.rank)}` : "Outside our list", popular(r.bucket)]), csv: "website-authority.csv" });
  }
  blocks.push(
    first.score
      ? { kind: "note", tone: "info", text: `Use the score to compare, not as a goal. To judge ${first.domain}, add three or four sites that show up for the same searches.` }
      : { kind: "note", tone: "info", text: `${first.domain} is not among the ${DATA.kept} best connected domains we keep. That is normal for a young or small site. It is not a penalty. Good first links: customers, partners, directories for your field and a page with your own numbers.` },
  );
  return {
    headline: rows.length > 1 ? `${sorted[0].domain} has the most authority` : first.score ? `${first.domain}: ${word(first.score).toLowerCase()}` : `${first.domain} has no score yet`,
    sub: `From links between websites, measured by Common Crawl, ${DATA.links}.`,
    ...(rows.length === 1 && first.score ? { score: first.score } : {}),
    stats: rows.length > 1 ? undefined : [
      { label: "Place by links", value: first.rank ? `About #${nice(first.rank)}` : "Outside our list" },
      { label: "Domains compared", value: DATA.linkTotal.toLocaleString("en-US") },
      { label: "Popularity in Chrome", value: popular(first.bucket) },
    ],
    blocks,
  };
}

/* ── popularity ─────────────────────────────────────────────────────── */

type Tranco = { ranks?: { date: string; rank: number }[] };
const day = (s: string) => new Date(`${s}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export async function websiteTraffic(v: Record<string, string>): Promise<ToolResult> {
  const list = hosts(v.domains, 5);
  const all = await Promise.all(list.map(standing));
  /* Tranco allows one question a second */
  const trends: ({ date: string; rank: number }[] | null)[] = [];
  for (const [i, s] of all.entries()) {
    if (i) await new Promise((r) => setTimeout(r, 1100));
    const ask = () => getJson<Tranco>(`https://tranco-list.eu/api/ranks/domain/${encodeURIComponent(s.domain)}`, 9000);
    let t = await ask();
    if (!t) await new Promise((r) => setTimeout(r, 1500)), (t = await ask());
    trends.push(t ? (t.ranks ?? []).sort((a, b) => a.date.localeCompare(b.date)) : null);
  }
  const line = (i: number) => {
    const t = trends[i];
    if (!t) return { now: "No answer", move: "No answer", text: "" };
    if (!t.length) return { now: "Not in the list", move: "-", text: "" };
    const a = t[0];
    const b = t[t.length - 1];
    const diff = (a.rank - b.rank) / a.rank;
    const move = t.length < 7 ? "Too few days" : Math.abs(diff) < 0.05 ? "Steady" : diff > 0 ? `Up ${Math.round(diff * 100)}%` : `Down ${Math.round(((b.rank - a.rank) / a.rank) * 100)}%`;
    return { now: `#${b.rank.toLocaleString("en-US")}`, move, text: `${day(a.date)} to ${day(b.date)}` };
  };
  const rows = all.map((s, i) => ({ s, ...line(i) }));
  const f = rows[0];
  const blocks: Block[] = [];
  if (rows.length > 1) blocks.push({ kind: "table", title: "Side by side", note: "Smaller numbers mean more visitors.", columns: ["Website", "People in Chrome", "Daily rank", "Last month"], rows: rows.map((r) => [r.s.domain, popular(r.s.bucket), r.now, r.move]), csv: "website-popularity.csv" });
  const t = trends[0];
  if (t && t.length > 6) {
    const step = Math.max(1, Math.floor(t.length / 6));
    blocks.push({ kind: "table", title: `Daily rank of ${f.s.domain}`, note: "1 is the most visited site in the world. So a falling number is good news.", columns: ["Date", "Rank"], rows: t.filter((_, i) => (t.length - 1 - i) % step === 0).reverse().map((x) => [day(x.date), `#${x.rank.toLocaleString("en-US")}`]) });
  }
  blocks.push({ kind: "note", tone: "info", text: f.s.bucket || (t && t.length) ? "We show places, not visits. Nobody outside the company knows its real visits, and tools that show an exact number are guessing it." : `${f.s.domain} is not in either list. Most small websites are not. For your own site, Google Search Console shows real clicks for free.` });
  return {
    headline: rows.length > 1 ? "Who gets more visitors" : f.s.bucket ? `${f.s.domain} is in the top ${f.s.bucket.toLocaleString("en-US")} worldwide` : t && t.length ? `${f.s.domain} is at ${f.now} worldwide` : `${f.s.domain} is too small for the public lists`,
    sub: "From Google's Chrome UX Report and the Tranco list.",
    stats: rows.length > 1 ? undefined : [{ label: "People in Chrome", value: popular(f.s.bucket) }, { label: "Daily rank", value: f.now }, { label: f.text || "Last month", value: f.move }],
    blocks,
  };
}

/* ── brand authority for AI ─────────────────────────────────────────── */

type Found = { search?: { id: string; label?: string; description?: string }[] };
type Entities = { entities?: Record<string, { claims?: Record<string, { mainsnak?: { datavalue?: { value?: unknown } } }[]>; sitelinks?: Record<string, { title: string }> }> };
const WD = "https://www.wikidata.org/w/api.php?format=json&";

async function wikidata(brand: string, root: string) {
  const s = await getJson<Found>(`${WD}action=wbsearchentities&language=en&limit=7&search=${encodeURIComponent(brand)}`);
  if (!s) return null;
  const ids = (s.search ?? []).map((x) => x.id);
  if (!ids.length) return { hit: undefined };
  const e = await getJson<Entities>(`${WD}action=wbgetentities&props=claims%7Csitelinks&ids=${ids.join("%7C")}`);
  if (!e) return null;
  for (const id of ids) {
    const x = e.entities?.[id];
    const sites = (x?.claims?.P856 ?? []).map((c) => String(c.mainsnak?.datavalue?.value ?? ""));
    if (sites.some((u) => { try { return rootDomain(new URL(u).hostname.replace(/^www\./, "")) === root; } catch { return false; } })) {
      return { hit: { id, description: s.search!.find((y) => y.id === id)?.description ?? "", article: x?.sitelinks?.enwiki?.title } };
    }
  }
  return { hit: undefined };
}

type Ext = { continue?: { eucontinue: string }; query?: { exturlusage?: { title: string; url: string }[] } };
/** English Wikipedia articles with a link to the domain. */
export async function wikipediaLinks(root: string): Promise<{ title: string; url: string }[] | null> {
  const seen = new Map<string, string>();
  let answered = false;
  await Promise.all(["https", "http"].map(async (proto) => {
    let next = "";
    for (let i = 0; i < 3; i++) {
      const r = await getJson<Ext>(`https://en.wikipedia.org/w/api.php?action=query&list=exturlusage&format=json&eunamespace=0&eulimit=500&euprotocol=${proto}&euquery=${encodeURIComponent(`*.${root}`)}${next ? `&eucontinue=${encodeURIComponent(next)}` : ""}`);
      if (!r) return;
      answered = true;
      for (const x of r.query?.exturlusage ?? []) if (!seen.has(x.title)) seen.set(x.title, x.url);
      next = r.continue?.eucontinue ?? "";
      if (!next) return;
    }
  }));
  return answered ? [...seen].map(([title, url]) => ({ title, url })) : null;
}

type HN = { hits?: { title?: string; url?: string; points?: number; objectID: string; created_at?: string }[] };
/** Hacker News stories that link to the domain, best first. */
export async function hackerNews(root: string) {
  const r = await getJson<HN>(`https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=100&restrictSearchableAttributes=url&query=${encodeURIComponent(root)}`);
  if (!r) return null;
  return (r.hits ?? []).filter((h) => { try { return rootDomain(new URL(h.url ?? "").hostname.replace(/^www\./, "")) === root; } catch { return false; } }).sort((a, b) => (b.points ?? 0) - (a.points ?? 0));
}

const PROFILES: [string, RegExp][] = [["LinkedIn", /linkedin\.com/], ["X", /\/\/(www\.)?(x|twitter)\.com/], ["YouTube", /youtube\.com/], ["GitHub", /github\.com/], ["Wikipedia", /wikipedia\.org/], ["Wikidata", /wikidata\.org/], ["Crunchbase", /crunchbase\.com/], ["G2", /g2\.com/], ["Capterra", /capterra\./], ["Trustpilot", /trustpilot\.com/], ["Product Hunt", /producthunt\.com/], ["Facebook", /facebook\.com/], ["Instagram", /instagram\.com/]];

export async function brandAuthority(v: Record<string, string>): Promise<ToolResult> {
  const brand = v.brand.replace(/\s+/g, " ").trim();
  const page = await loadPage(toUrl(v.url).origin);
  const f = readFacts(page);
  const host = new URL(page.url).hostname.replace(/^www\./, "");
  const root = rootDomain(host);
  const [st, wd, wiki, hn] = await Promise.all([standing(host), wikidata(brand, root), wikipediaLinks(root), hackerNews(root)]);
  const org = f.schemaRaw.find((o) => /Organization|Corporation|LocalBusiness|OnlineStore/i.test(JSON.stringify(o["@type"] ?? "")));
  const same = org?.sameAs ? (Array.isArray(org.sameAs) ? org.sameAs : [org.sameAs]).map(String) : [];
  const out = [...same, ...f.links.filter((l) => !l.internal).map((l) => l.href)];
  const profiles = PROFILES.filter(([, re]) => out.some((u) => re.test(u))).map(([n]) => n);
  const score = st.rank ? scoreOfRank(st.rank) : 0;

  const items: (CheckItem & { w: number; got: number; group: number })[] = [];
  const add = (group: number, w: number, got: number, tone: Tone, label: string, detail?: string, fix?: string) => items.push({ group, w, got: w * got, tone, label, detail, fix: tone === "pass" ? undefined : fix });

  const k = f.title.toLowerCase().includes(brand.toLowerCase()) || f.headings.some((h) => h.level === 1 && h.text.toLowerCase().includes(brand.toLowerCase()));
  add(0, 8, k ? 1 : 0, k ? "pass" : "fail", k ? "Your homepage title or heading says your name" : "Your homepage title and heading don't say your name", undefined, `Put "${brand}" and what it is in the page title. For example: ${brand}: what it does for whom.`);
  add(0, 12, org ? 1 : 0, org ? "pass" : "fail", org ? "Organization data is on the homepage" : "No Organization data on the homepage", undefined, "Add it with our Organization schema generator. It tells machines your name, logo and profiles.");
  if (org) add(0, 8, Math.min(1, same.length / 3), same.length >= 3 ? "pass" : same.length ? "warn" : "fail", same.length ? `It lists ${same.length} profile${same.length > 1 ? "s" : ""} (sameAs)` : "It lists no profiles (sameAs)", undefined, "Add the addresses of your LinkedIn, X, YouTube, GitHub or Crunchbase page.");
  else add(0, 8, 0, "fail", "No list of your profiles (sameAs)", undefined, "It is part of the Organization data above.");
  add(0, 12, Math.min(1, profiles.length / 4), profiles.length >= 4 ? "pass" : profiles.length ? "warn" : "fail", profiles.length ? `Profiles we found: ${profiles.join(", ")}` : "No profiles found on the homepage", undefined, "Link to the profiles you really use, and write the same name and the same one-line description on each.");

  if (wd === null) add(1, 0, 0, "info", "Wikidata did not answer. Try again later.");
  else add(1, 12, wd.hit ? 1 : 0, wd.hit ? "pass" : "warn", wd.hit ? `Wikidata knows you: ${wd.hit.id}` : "No Wikidata entry with your website", wd.hit ? wd.hit.description : undefined, "Add a Wikidata entry once other sources write about you. Without such sources it may be deleted.");
  if (wd) add(1, 8, wd.hit?.article ? 1 : 0, wd.hit?.article ? "pass" : "info", wd.hit?.article ? `Wikipedia has an article: ${wd.hit.article}` : "No English Wikipedia article", undefined, "Most companies don't have one. Don't write your own. It follows press coverage.");
  if (wiki === null) add(1, 0, 0, "info", "Wikipedia did not answer. Try again later.");
  else add(1, 8, Math.min(1, wiki.length / 3), wiki.length ? "pass" : "info", wiki.length ? `${wiki.length} Wikipedia article${wiki.length > 1 ? "s" : ""} link to your site` : "No Wikipedia article links to your site", wiki.slice(0, 4).map((x) => x.title).join(", ") || undefined, "Original numbers and research are what editors quote.");

  add(2, 20, st.rank ? Math.min(1, score / 50) : 0, score >= 40 ? "pass" : score ? "warn" : "fail", st.rank ? `Link authority ${score} of 100` : "Too few links for an authority score", st.rank ? `About #${nice(st.rank)} of 126 million domains` : undefined, "Links from pages about your field count most. Start with partners, customers and lists that name your rivals.");
  add(2, 6, st.bucket ? 1 : 0, st.bucket ? "pass" : "info", st.bucket ? `${popular(st.bucket)} website in Chrome` : "Not in Chrome's top 1 million sites", undefined, "Normal for a young site.");
  if (hn === null) add(2, 0, 0, "info", "Hacker News did not answer. Try again later.");
  else add(2, 6, Math.min(1, hn.length / 3), hn.length ? "pass" : "info", hn.length ? `${hn.length >= 100 ? "100 or more" : hn.length} Hacker News post${hn.length > 1 ? "s" : ""} link to you` : "No Hacker News post links to you", hn[0]?.title ? `Best one: ${hn[0].title} (${hn[0].points ?? 0} points)` : undefined, "Only useful if you build for developers or founders.");

  const total = items.reduce((a, x) => a + x.w, 0);
  const points = Math.round((items.reduce((a, x) => a + x.got, 0) / total) * 100);
  const group = (n: number, title: string): Block => ({ kind: "checks", title, items: items.filter((x) => x.group === n).map(({ tone, label, detail, fix }) => ({ tone, label, detail, fix })) });
  const todo = items.filter((x) => x.fix && x.w > x.got && x.tone !== "info").sort((a, b) => b.w - b.got - (a.w - a.got)).slice(0, 3);
  return {
    headline: points >= 70 ? `${brand} is easy to recognise` : points >= 40 ? `${brand} is partly known` : `${brand} is hard to recognise yet`,
    sub: "How many public signs tell a machine who you are. It is not a score from ChatGPT or Google.",
    score: points,
    blocks: [
      ...(todo.length ? [{ kind: "list" as const, title: "Do these first", items: todo.map((x) => x.fix!) }] : []),
      group(0, "On your own site"), group(1, "In public knowledge bases"), group(2, "Links and mentions"),
    ],
  };
}

/* ── backlinks ──────────────────────────────────────────────────────── */

type Seen = { page: string; from: string };
const clean = (s: string) => s.replace(/\s+/g, " ").trim();

export async function backlinkChecker(v: Record<string, string>): Promise<ToolResult> {
  const host = toHost(v.domain).replace(/^www\./, "");
  const root = rootDomain(host);
  const given = (v.pages ?? "").split(/[\n\s]+/).filter(Boolean).slice(0, 25);
  const [wiki, hn, st] = await Promise.all([wikipediaLinks(root), hackerNews(root), standing(host)]);

  const check = async ({ page, from }: Seen) => {
    const base = { page, from, host: "", state: "", anchor: "", kind: "", found: false };
    try {
      const u = toUrl(page);
      base.host = rootDomain(u.hostname.replace(/^www\./, ""));
      const p = await load(u, { timeoutMs: 10_000 });
      if (!p.ok) return { ...base, state: [401, 403, 429, 503].includes(p.status) ? "Page blocks our visit" : `Page gives HTTP ${p.status}` };
      const f = readFacts(p);
      const hits = f.links.filter((l) => { try { return rootDomain(new URL(l.href).hostname.replace(/^www\./, "")) === root; } catch { return false; } });
      const hit = hits.find((l) => !l.nofollow) ?? hits[0];
      if (!hit) return { ...base, state: p.html.toLowerCase().includes(root) ? "Named, but no link" : "No link found" };
      const noindex = f.noindex || /noindex/i.test(p.headers["x-robots-tag"] ?? "");
      return { ...base, found: true, state: noindex ? "Live, but page is hidden from Google" : "Live", anchor: clean(hit.text) || "(picture or empty)", kind: hit.nofollow ? "Nofollow" : "Follow" };
    } catch (e) {
      return { ...base, state: e instanceof ToolInputError ? "Could not open the page" : "Could not read the page" };
    }
  };
  const checked = await pool(given.map((page) => ({ page, from: "You" })), 6, check);
  const ranks = new Map((await standings([...new Set(checked.map((c) => c.host).filter(Boolean))])).map((s) => [s.domain, s.rank ? String(scoreOfRank(s.rank)) : "-"]));
  const live = checked.filter((c) => c.found);
  const blocks: Block[] = [];
  if (checked.length) blocks.push({ kind: "table", title: "The pages you gave us", note: "We opened each page just now and looked for a link to you.", columns: ["Page", "Result", "Link text", "Type", "Authority"], rows: checked.map((c) => [c.page, c.state, c.anchor || "-", c.kind || "-", ranks.get(c.host) ?? "-"]), csv: "backlinks-checked.csv" });
  if (wiki?.length) blocks.push({ kind: "table", title: "Wikipedia articles that link to you", note: "Wikipedia links are nofollow. They still bring readers, and AI apps read Wikipedia a lot.", columns: ["Article", "Links to"], rows: wiki.slice(0, 200).map((x) => [`https://en.wikipedia.org/wiki/${encodeURIComponent(x.title.replace(/ /g, "_"))}`, x.url]), csv: "wikipedia-links.csv" });
  if (hn?.length) blocks.push({ kind: "table", title: "Hacker News posts that link to you", columns: ["Post", "Title", "Points", "Date"], rows: hn.slice(0, 100).map((x) => [`https://news.ycombinator.com/item?id=${x.objectID}`, x.title ?? "-", String(x.points ?? 0), (x.created_at ?? "").slice(0, 10)]), csv: "hacker-news-links.csv" });
  if (wiki === null || hn === null) blocks.push({ kind: "note", tone: "warn", text: `${[wiki === null && "Wikipedia", hn === null && "Hacker News"].filter(Boolean).join(" and ")} did not answer this time. Try again in a minute.` });
  if (!checked.length) blocks.push({ kind: "note", tone: "info", text: "Know pages that should link to you? Paste them in the second box. We open each one and tell you if the link is live, and if it counts for Google." });
  blocks.push({ kind: "note", tone: "info", text: `For the full list of links to your own site, use Google Search Console: open "Links", then export. It is free and comes from Google.` });
  return {
    headline: checked.length ? `${live.length} of ${checked.length} links are live` : `${(wiki?.length ?? 0) + (hn?.length ?? 0)} open links found for ${root}`,
    sub: "This is not a full list of backlinks. We show only links we can prove.",
    stats: [
      { label: "Link authority", value: st.rank ? `${scoreOfRank(st.rank)} of 100` : "No score yet" },
      { label: "Wikipedia articles", value: wiki ? String(wiki.length) : "No answer" },
      { label: "Hacker News posts", value: hn ? (hn.length >= 100 ? "100+" : String(hn.length)) : "No answer" },
      ...(checked.length ? [{ label: "Follow links", value: String(live.filter((c) => c.kind === "Follow").length) }] : []),
    ],
    blocks,
  };
}

/* ── saved copies ───────────────────────────────────────────────────── */

const stamp = (t: string) => new Date(Date.UTC(+t.slice(0, 4), +t.slice(4, 6) - 1, +t.slice(6, 8))).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

async function getText(url: string, ms: number): Promise<string | null> {
  try {
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; Prominelle/1.0; +https://prominelle.com)" }, signal: AbortSignal.timeout(ms) });
    return r.ok ? await r.text() : r.status === 404 ? "" : null;
  } catch {
    return null;
  }
}

export async function cacheChecker(v: Record<string, string>): Promise<ToolResult> {
  const u = toUrl(v.url);
  const target = `${u.host}${u.pathname}${u.search}`;
  const q = encodeURIComponent(target);
  const year = new Date().getUTCFullYear() - 1;
  const common = async () => {
    const list = await getJson<{ id: string; name: string; "cdx-api": string }[]>("https://index.commoncrawl.org/collinfo.json", 15_000);
    if (!list?.[0]) return null;
    const t = await getText(`${list[0]["cdx-api"]}?url=${q}&output=json&limit=20&fl=timestamp,status`, 32_000);
    return t === null ? null : { name: list[0].name, rows: t.split("\n").filter((x) => x.startsWith("{")).map((x) => JSON.parse(x) as { timestamp: string; status: string }) };
  };
  /* the archive limits busy visitors, so the second question is asked only when the first has no answer */
  const wayback = async () => {
    const recent = await getText(`https://web.archive.org/cdx/search/cdx?url=${q}&from=${year}&filter=statuscode:200&collapse=timestamp:6&fl=timestamp&limit=-24`, 20_000);
    const near = /\d{14}/.test(recent ?? "") ? null : await getJson<{ archived_snapshots?: { closest?: { url: string; timestamp: string; status: string } } }>(`https://archive.org/wayback/available?url=${q}`, 15_000);
    return [near, recent] as const;
  };
  const [[near, recent], cc] = await Promise.all([wayback(), common()]);
  const last = near?.archived_snapshots?.closest;
  const months = (recent ?? "").split("\n").map((x) => x.trim()).filter((x) => /^\d{14}$/.test(x)).reverse();
  const newest = months[0] && (!last || months[0] > last.timestamp) ? { url: `https://web.archive.org/web/${months[0]}/${u.href}`, timestamp: months[0], status: "200" } : last;
  const good = cc?.rows.filter((r) => r.status === "200") ?? [];
  const ccLast = cc?.rows.at(-1);
  const items: CheckItem[] = [
    { tone: "info", label: "Google's cache: closed", detail: "Google took away the cached link in 2024. The old cache: search no longer works for any page." },
    near === null && recent === null ? { tone: "info", label: "The Wayback Machine did not answer", detail: "It is often busy. Try again in a minute." } : newest ? { tone: "pass", label: `Wayback Machine: saved on ${stamp(newest.timestamp)}` } : { tone: "warn", label: "Wayback Machine: no copy", fix: "Open web.archive.org/save and enter the address. It is free and takes a minute." },
    cc === null ? { tone: "info", label: "Common Crawl did not answer", detail: "Its index is slow at times. Try again later." } : good.length ? { tone: "pass", label: `Common Crawl: read on ${stamp(good.at(-1)!.timestamp)}`, detail: `In the crawl of ${cc.name.replace(/ Index$/, "")}. Many AI models learn from this archive.` } : ccLast ? { tone: "warn", label: `Common Crawl: tried, but got HTTP ${ccLast.status}`, fix: "A redirect is fine: check the final address instead. An error means your server turned the bot away." } : { tone: "warn", label: "Common Crawl: not in the latest crawl", detail: "It reads only a part of the web each month.", fix: "Check that robots.txt does not block CCBot, and link to this page from your other pages." },
  ];
  return {
    headline: newest || good.length ? "We found a saved copy" : "No saved copy found",
    sub: target,
    blocks: [
      ...(newest ? [{ kind: "note" as const, tone: "pass" as const, text: `Newest copy: ${newest.url.replace(/^http:/, "https:")}` }] : []),
      { kind: "checks", title: "Where we looked", items },
      ...(months.length > 1 ? [{ kind: "table" as const, title: "Older copies, one for each month", columns: ["Saved on", "Open"], rows: months.map((m) => [stamp(m), `https://web.archive.org/web/${m}/${u.href}`]) }] : []),
      { kind: "note", tone: "info", text: "Want to see what Google has now? For your own site, open Search Console, paste the address in the top bar and choose \"View crawled page\"." },
    ],
  };
}
