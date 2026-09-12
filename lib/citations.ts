import type { Citation } from "./gemini";
import { matchesBrand } from "./scoring";

export interface SourceEntry {
  domain: string;
  urls: string[];
  titles: string[];
  citationCount: number;
  brandPresent: boolean;
}

export function extractDomain(url: string): string {
  try {
    const host = new URL(url).hostname;
    return host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function normalizeCitations(citations: Citation[]): Citation[] {
  return citations.map((c) => ({
    ...c,
    domain: extractDomain(c.url),
    url: cleanUrl(c.url),
  }));
}

function cleanUrl(url: string): string {
  try {
    const u = new URL(url);
    const trackingParams = [
      "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
      "ref", "fbclid", "gclid", "msclkid",
    ];
    for (const p of trackingParams) u.searchParams.delete(p);
    return u.toString();
  } catch {
    return url;
  }
}

export function buildSourceList(
  allCitations: Citation[],
  brandDomain: string,
  brandName?: string,
  contentByUrl?: Map<string, string>,
): SourceEntry[] {
  const normalized = normalizeCitations(allCitations);
  const byDomain = new Map<string, { urls: Set<string>; titles: Set<string>; count: number }>();

  for (const c of normalized) {
    const existing = byDomain.get(c.domain) || { urls: new Set(), titles: new Set(), count: 0 };
    existing.urls.add(c.url);
    if (c.title) existing.titles.add(c.title);
    existing.count++;
    byDomain.set(c.domain, existing);
  }

  const cleanBrand = brandDomain.replace(/^www\./, "").toLowerCase();

  const entries: SourceEntry[] = [];
  for (const [domain, data] of byDomain) {
    const isOwnDomain = domain.toLowerCase() === cleanBrand;
    let present = isOwnDomain;

    if (!present && brandName) {
      for (const title of data.titles) {
        if (matchesBrand(title, brandName)) { present = true; break; }
      }
    }

    if (!present && brandName && contentByUrl) {
      for (const url of data.urls) {
        const content = contentByUrl.get(url);
        if (content && matchesBrand(content, brandName)) { present = true; break; }
      }
    }

    entries.push({
      domain,
      urls: [...data.urls],
      titles: [...data.titles],
      citationCount: data.count,
      brandPresent: present,
    });
  }

  return entries.sort((a, b) => b.citationCount - a.citationCount);
}

export function findGaps(sourceList: SourceEntry[], brandDomain: string): SourceEntry[] {
  const cleanBrand = brandDomain.replace(/^www\./, "").toLowerCase();
  return sourceList.filter(
    (s) => s.domain.toLowerCase() !== cleanBrand && !s.brandPresent
  );
}
