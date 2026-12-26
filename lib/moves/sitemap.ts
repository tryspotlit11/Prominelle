/* ── Your pages, from your sitemap (18 Dec, step 4) ───────────────────
   The Site check crawls a sample (Prominelle's had 10 pages), so "improve a
   page you already have" missed most pages. The sitemap lists them all.
   One fetch per domain every 6 hours (in-memory), 4 s timeout, a sitemap
   index followed one level (first 3 child sitemaps). Never throws. */

import { safeFetch } from "@/lib/net-guard";

const TTL = 6 * 3_600_000;
const cache = new Map<string, { at: number; urls: string[] }>();

const locs = (xml: string) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, "&"));

async function get(url: string): Promise<string> {
  const res = await safeFetch(url, { timeoutMs: 4000, maxBytes: 1_500_000 }).catch(() => null);
  return res?.ok ? res.body : "";
}

export async function getSitemapPages(domain: string): Promise<{ url: string; title: string }[]> {
  const host = domain.toLowerCase().replace(/^www\./, "");
  const hit = cache.get(host);
  if (hit && Date.now() - hit.at < TTL) return hit.urls.map((url) => ({ url, title: "" }));
  let xml = await get(`https://${host}/sitemap.xml`);
  if (!xml) xml = await get(`https://www.${host}/sitemap.xml`);
  let urls: string[] = [];
  if (/<sitemapindex/i.test(xml)) {
    const kids = await Promise.all(locs(xml).slice(0, 3).map(get));
    urls = kids.flatMap(locs);
  } else urls = locs(xml);
  urls = [...new Set(urls)]
    .filter((u) => {
      try {
        return new URL(u).hostname.replace(/^www\./, "") === host;
      } catch {
        return false;
      }
    })
    .slice(0, 500);
  cache.set(host, { at: Date.now(), urls });
  return urls.map((url) => ({ url, title: "" }));
}
