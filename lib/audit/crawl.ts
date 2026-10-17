import { safeFetch } from "@/lib/net-guard";
import { fetchAndParseRobots, type RobotsResult } from "./robots";
import * as cheerio from "cheerio";

export interface DiscoveredPage {
  url: string;
  priority: number;
  lastmod: string | null;
  source: "sitemap" | "homepage";
}

export interface CrawlDiscovery {
  robots: RobotsResult;
  pages: DiscoveredPage[];
  sitemapFound: boolean;
}

export async function discoverPages(
  domain: string,
  maxPages = 50,
): Promise<CrawlDiscovery> {
  const robots = await fetchAndParseRobots(domain);

  let sitemapUrls = robots.sitemapUrls;
  if (sitemapUrls.length === 0) {
    sitemapUrls = [`https://${domain}/sitemap.xml`];
  }

  const allPages: DiscoveredPage[] = [];
  let sitemapFound = false;

  for (const sitemapUrl of sitemapUrls.slice(0, 3)) {
    const pages = await parseSitemap(sitemapUrl, domain);
    if (pages.length > 0) {
      sitemapFound = true;
      allPages.push(...pages);
    }
  }

  if (allPages.length === 0) {
    allPages.push({
      url: `https://${domain}/`,
      priority: 1.0,
      lastmod: null,
      source: "homepage",
    });
  }

  /* web pages only: sitemaps also list files (Shopify adds /agents.md),
     and scoring a markdown file as a page reads as a false "not ready" */
  const unique = dedupeByUrl(allPages).filter(
    (p) => !/\.(md|txt|xml|json|pdf|jpe?g|png|gif|webp|svg|zip|csv)$/i.test(new URL(p.url, `https://${domain}`).pathname),
  );
  unique.sort((a, b) => b.priority - a.priority);

  return {
    robots,
    pages: unique.slice(0, maxPages),
    sitemapFound,
  };
}

async function parseSitemap(
  sitemapUrl: string,
  domain: string,
): Promise<DiscoveredPage[]> {
  try {
    const { ok, body } = await safeFetch(sitemapUrl, {
      timeoutMs: 10_000,
      maxBytes: 2_000_000,
      headers: { Accept: "application/xml, text/xml" },
    });

    if (!ok || !body.trim()) return [];

    if (body.includes("<sitemapindex")) {
      return parseSitemapIndex(body, domain);
    }

    return parseSitemapUrlset(body, domain);
  } catch {
    return [];
  }
}

function parseSitemapUrlset(
  xml: string,
  domain: string,
): DiscoveredPage[] {
  const pages: DiscoveredPage[] = [];
  const $ = cheerio.load(xml, { xmlMode: true });

  $("url").each((_, el) => {
    const loc = $(el).find("loc").text().trim();
    if (!loc) return;

    try {
      const u = new URL(loc);
      if (u.hostname !== domain && !u.hostname.endsWith(`.${domain}`)) return;
    } catch {
      return;
    }

    const priority = parseFloat($(el).find("priority").text()) || 0.5;
    const lastmod = $(el).find("lastmod").text().trim() || null;

    pages.push({ url: loc, priority, lastmod, source: "sitemap" });
  });

  return pages;
}

async function parseSitemapIndex(
  xml: string,
  domain: string,
): Promise<DiscoveredPage[]> {
  const $ = cheerio.load(xml, { xmlMode: true });
  const childUrls: string[] = [];

  $("sitemap loc").each((_, el) => {
    const loc = $(el).text().trim();
    if (loc) childUrls.push(loc);
  });

  const pages: DiscoveredPage[] = [];
  for (const childUrl of childUrls.slice(0, 3)) {
    try {
      const { ok, body } = await safeFetch(childUrl, {
        timeoutMs: 10_000,
        maxBytes: 2_000_000,
      });
      if (ok && body) {
        pages.push(...parseSitemapUrlset(body, domain));
      }
    } catch {
      continue;
    }
  }

  return pages;
}

function dedupeByUrl(pages: DiscoveredPage[]): DiscoveredPage[] {
  const seen = new Set<string>();
  return pages.filter((p) => {
    const key = p.url.replace(/\/$/, "").toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
