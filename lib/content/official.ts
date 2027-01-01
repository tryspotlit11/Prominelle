/* ── Rivals' own pricing pages (31 Dec) ───────────────────────────────
   A comparison used to take prices from other blogs, some of them rivals
   too. Now each named tool's own /pricing page is read the same day. A page
   that shows no price in its HTML is skipped, never guessed. */

import * as cheerio from "cheerio";
import { safeFetch } from "@/lib/net-guard";
import type { OfficialPage } from "./types";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";
const PRICE = /[$€£]\s?\d/;

/** The page's text around each price, in reading order. */
export function priceText(html: string, max = 900): string {
  const $ = cheerio.load(html);
  $("script,style,noscript,svg,iframe,nav,footer,[aria-hidden=true]").remove();
  const parts: string[] = [];
  $("body *").each((_, el) => {
    const own = $(el).contents().toArray().filter((n) => n.type === "text").map((n) => $(n).text()).join(" ").replace(/\s+/g, " ").trim();
    if (own && own !== parts[parts.length - 1]) parts.push(own.slice(0, 160));
  });
  /* "$" and "29" often sit in separate elements */
  const joined: string[] = [];
  for (const p of parts) {
    if (joined.length && /^[$€£]$/.test(joined[joined.length - 1]) && /^\d/.test(p)) joined[joined.length - 1] += p;
    else joined.push(p);
  }
  const keep = new Set<number>();
  joined.forEach((p, i) => {
    if (PRICE.test(p)) for (let k = Math.max(0, i - 3); k <= Math.min(joined.length - 1, i + 4); k++) keep.add(k);
  });
  let out = "";
  for (const i of [...keep].sort((a, b) => a - b)) {
    if (out.length + joined[i].length > max) break;
    out += `${out ? " · " : ""}${joined[i]}`;
  }
  return PRICE.test(out) ? out : "";
}

export async function readOfficial(tools: { name: string; domain?: string | null }[]): Promise<OfficialPage[]> {
  const seen = new Set<string>();
  const list = tools
    .map((t) => ({ name: t.name, domain: (t.domain ?? "").replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "").toLowerCase() }))
    .filter((t) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(t.domain) && !seen.has(t.domain) && seen.add(t.domain))
    .slice(0, 7);
  const pages = await Promise.all(
    list.map(async ({ name, domain }) => {
      try {
        const res = await safeFetch(`https://${domain}/pricing`, { timeoutMs: 8000, maxBytes: 2_000_000, headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" } });
        const text = res.ok ? priceText(res.body) : "";
        return text ? { name, url: res.finalUrl || `https://${domain}/pricing`, text, readAt: new Date().toISOString() } : null;
      } catch {
        return null;
      }
    }),
  );
  return pages.filter((p): p is OfficialPage => p !== null);
}
