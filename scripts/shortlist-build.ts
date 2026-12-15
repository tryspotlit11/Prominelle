/* Turn a chatgpt-panel.ts output file into lib/shortlist-data.json.

   Run:  npx jiti scripts/shortlist-build.ts <panel-out.json> <topics.json>
   topics.json: { "<slug>": { "topic": "...", "intro": "...", "brands": { "Brand": ["Brand", "Other spelling"] } } }
   A brand counts as named in an answer when any of its spellings appears in
   the answer text (whole word, any case). Its spot is the order in which the
   listed brands first appear. The brand list is curated by hand from the
   answers, so headings like "Best overall" never count as brands.
   Pages already in lib/shortlist-data.json with other slugs are kept, so a
   monthly refresh can rebuild one page at a time. */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import type { ShortlistPage } from "../lib/shortlist";

const [panelFile, topicsFile] = process.argv.slice(2);
if (!panelFile || !topicsFile) throw new Error("usage: shortlist-build.ts <panel-out.json> <topics.json>");

type Run = { ok: boolean; text: string; brands: string[]; citations: { url: string; domain: string }[]; searchQueries: string[]; webSearch: boolean | null };
type Q = { slug: string; question: string; country: string; collectedAt: string; runs: Run[] };

const panel = JSON.parse(readFileSync(panelFile, "utf8")) as Q[];
const topics = JSON.parse(readFileSync(topicsFile, "utf8")) as Record<
  string,
  { topic: string; intro: string; brands: Record<string, string[]> }
>;
const OUT = new URL("../lib/shortlist-data.json", import.meta.url);
const existing: ShortlistPage[] = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : [];

const strip = (d: string) => d.replace(/^www\./, "").toLowerCase();

const built: ShortlistPage[] = [];
for (const q of panel) {
  const meta = topics[q.slug];
  if (!meta) {
    console.warn(`skip ${q.slug}: no topic entry`);
    continue;
  }
  const runs = q.runs.filter((r) => r.ok);
  if (runs.length === 0) {
    console.warn(`skip ${q.slug}: no answers`);
    continue;
  }
  const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matchers = Object.entries(meta.brands).map(([name, spellings]) => ({
    name,
    re: new RegExp(`(^|[^A-Za-z0-9])(${spellings.map(esc).join("|")})(?![A-Za-z0-9])`, "i"),
  }));

  /* a cited domain is a brand's own site when one of its labels matches a
     brand spelling ("quickbooks.intuit.com" → QuickBooks) */
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
  const brandKeys = new Set(
    Object.entries(meta.brands)
      .flatMap(([n, sp]) => [n, ...sp].flatMap((x) => [norm(x), norm(x.split(/[ .]/)[0])]))
      .filter((k) => k.length >= 3),
  );
  const isOwn = (domain: string) =>
    brandKeys.has(norm(domain)) || domain.split(".").slice(0, -1).some((l) => brandKeys.has(norm(l)));

  const brandStats = new Map<string, { named: number; posSum: number }>();
  const srcStats = new Map<string, { cited: number; url: string }>();
  const searchCount = new Map<string, number>();
  for (const r of runs) {
    const found = matchers
      .map((m) => ({ name: m.name, at: r.text.search(m.re) }))
      .filter((x) => x.at >= 0)
      .sort((a, b) => a.at - b.at);
    found.forEach((x, i) => {
      const s = brandStats.get(x.name) ?? { named: 0, posSum: 0 };
      s.named++;
      s.posSum += i + 1;
      brandStats.set(x.name, s);
    });
    const doms = new Set<string>();
    for (const c of r.citations) {
      const d = strip(c.domain || new URL(c.url).hostname);
      if (doms.has(d)) continue;
      doms.add(d);
      const s = srcStats.get(d) ?? { cited: 0, url: c.url };
      s.cited++;
      srcStats.set(d, s);
    }
    for (const sq of r.searchQueries) {
      const k = sq.trim().toLowerCase();
      if (k) searchCount.set(k, (searchCount.get(k) ?? 0) + 1);
    }
  }

  built.push({
    slug: q.slug,
    question: q.question,
    topic: meta.topic,
    intro: meta.intro,
    country: q.country,
    collectedAt: q.collectedAt,
    answers: runs.length,
    asked: q.runs.length,
    searched: runs.filter((r) => r.webSearch || r.citations.length > 0).length,
    brands: [...brandStats]
      .map(([name, s]) => ({ name, named: s.named, avgPosition: Math.round((s.posSum / s.named) * 10) / 10 }))
      .sort((a, b) => b.named - a.named || a.avgPosition - b.avgPosition)
      .slice(0, 15),
    sources: [...srcStats]
      .map(([domain, s]) => ({ domain, cited: s.cited, url: s.url, own: isOwn(domain) }))
      .sort((a, b) => Number(a.own) - Number(b.own) || b.cited - a.cited)
      .slice(0, 16),
    searches: [...searchCount].sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 8),
  });
}

const slugs = new Set(built.map((b) => b.slug));
const merged = [...existing.filter((p) => !slugs.has(p.slug)), ...built];
writeFileSync(OUT, JSON.stringify(merged, null, 2) + "\n");
console.log(`Wrote ${built.length} pages (${merged.length} total) to lib/shortlist-data.json`);
for (const p of built) console.log(`${p.slug}: ${p.answers}/${p.asked} · ${p.brands.slice(0, 6).map((b) => `${b.name} ${b.named}`).join(", ")}`);
