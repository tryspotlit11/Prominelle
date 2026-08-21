import type { SourceEntry } from "./citations";

export interface DiagnosticCheck {
  id: string;
  label: string;
  status: "pass" | "fail" | "warn" | "unknown";
  hypothesis: string;
  evidence: string;
  couldNotCheck?: string;
}

export interface DiagnosticsResult {
  checks: DiagnosticCheck[];
  citationGapSummary: string | null;
}

async function fetchWithBot(
  url: string,
  botName: string,
  userAgent: string,
): Promise<{ status: number; blocked: boolean }> {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      headers: { "User-Agent": userAgent },
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
    });
    const blocked = res.status === 403 || res.status === 401 || res.status === 451;
    return { status: res.status, blocked };
  } catch {
    return { status: 0, blocked: false };
  }
}

async function checkRobotsTxt(
  domain: string,
): Promise<{ exists: boolean; blockedBots: string[] }> {
  try {
    const res = await fetch(`https://${domain}/robots.txt`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { exists: false, blockedBots: [] };
    const text = await res.text();

    const AI_BOTS = ["GPTBot", "ClaudeBot", "PerplexityBot", "OAI-SearchBot", "Google-Extended"];
    const blockedBots: string[] = [];

    for (const bot of AI_BOTS) {
      const pattern = new RegExp(
        `User-agent:\\s*${bot}[\\s\\S]*?Disallow:\\s*/`,
        "i",
      );
      if (pattern.test(text)) {
        blockedBots.push(bot);
      }
    }

    return { exists: true, blockedBots };
  } catch {
    return { exists: false, blockedBots: [] };
  }
}

async function checkCrawlerAccess(domain: string): Promise<DiagnosticCheck> {
  const BOTS: { name: string; ua: string }[] = [
    { name: "GPTBot", ua: "Mozilla/5.0 AppleWebKit/537.36 (compatible; GPTBot/1.0)" },
    { name: "ClaudeBot", ua: "Mozilla/5.0 (compatible; ClaudeBot/1.0)" },
    { name: "PerplexityBot", ua: "Mozilla/5.0 (compatible; PerplexityBot/1.0)" },
  ];

  const url = `https://${domain}`;
  const results = await Promise.all(
    BOTS.map(async (bot) => {
      const r = await fetchWithBot(url, bot.name, bot.ua);
      return { ...bot, ...r };
    }),
  );

  const robots = await checkRobotsTxt(domain);

  const httpBlocked = results.filter(r => r.blocked).map(r => r.name);
  const robotsBlocked = robots.blockedBots;
  const allBlocked = [...new Set([...httpBlocked, ...robotsBlocked])];

  if (allBlocked.length === 0) {
    return {
      id: "crawler_access",
      label: "AI crawler access",
      status: "pass",
      hypothesis: "AI crawlers can reach your site.",
      evidence: `Tested ${BOTS.map(b => b.name).join(", ")} — all returned 200. ${robots.exists ? "robots.txt exists, no AI bots blocked." : "No robots.txt found."}`,
    };
  }

  return {
    id: "crawler_access",
    label: "AI crawler access",
    status: "fail",
    hypothesis: "Your site blocks AI crawlers, which may prevent AI models from indexing your content.",
    evidence: `Blocked: ${allBlocked.join(", ")}. ${httpBlocked.length > 0 ? `HTTP 403 for: ${httpBlocked.join(", ")}. ` : ""}${robotsBlocked.length > 0 ? `robots.txt disallows: ${robotsBlocked.join(", ")}.` : ""}`,
  };
}

async function checkSchema(domain: string): Promise<DiagnosticCheck> {
  try {
    const res = await fetch(`https://${domain}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ReachRadar/1.0)",
        Accept: "text/html",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      return {
        id: "schema",
        label: "Structured data (JSON-LD)",
        status: "unknown",
        hypothesis: "Could not check — site returned an error.",
        evidence: `HTTP ${res.status}`,
        couldNotCheck: "Site was unreachable for schema check.",
      };
    }

    const html = (await res.text()).slice(0, 400_000);
    const ldBlocks = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];

    if (ldBlocks.length === 0) {
      return {
        id: "schema",
        label: "Structured data (JSON-LD)",
        status: "fail",
        hypothesis: "No JSON-LD structured data found. AI models use schema markup to understand what your business does.",
        evidence: "Scanned homepage — zero <script type=\"application/ld+json\"> blocks found.",
      };
    }

    const allText = ldBlocks.map(m => m[1]).join(" ");
    const hasOrg = /"Organization"/i.test(allText);
    const hasProduct = /"Product"/i.test(allText);
    const hasFaq = /"FAQPage"/i.test(allText);
    const hasSoftware = /"SoftwareApplication"/i.test(allText);

    const found: string[] = [];
    if (hasOrg) found.push("Organization");
    if (hasProduct) found.push("Product");
    if (hasFaq) found.push("FAQPage");
    if (hasSoftware) found.push("SoftwareApplication");

    if (found.length === 0) {
      return {
        id: "schema",
        label: "Structured data (JSON-LD)",
        status: "warn",
        hypothesis: "JSON-LD exists but missing key types (Organization, Product, FAQPage).",
        evidence: `Found ${ldBlocks.length} JSON-LD block(s), but none contain Organization, Product, FAQPage, or SoftwareApplication types.`,
      };
    }

    return {
      id: "schema",
      label: "Structured data (JSON-LD)",
      status: "pass",
      hypothesis: "Structured data is present and includes useful types for AI indexing.",
      evidence: `Found: ${found.join(", ")} across ${ldBlocks.length} JSON-LD block(s).`,
    };
  } catch {
    return {
      id: "schema",
      label: "Structured data (JSON-LD)",
      status: "unknown",
      hypothesis: "Could not fetch the site to check schema.",
      evidence: "Request timed out or failed.",
      couldNotCheck: "Site was unreachable.",
    };
  }
}

async function checkLlmsTxt(domain: string): Promise<DiagnosticCheck> {
  try {
    const res = await fetch(`https://${domain}/llms.txt`, {
      signal: AbortSignal.timeout(6000),
    });

    if (res.ok) {
      const text = (await res.text()).slice(0, 500);
      return {
        id: "llms_txt",
        label: "llms.txt",
        status: "pass",
        hypothesis: "Your site has an llms.txt file — this helps AI models understand your content structure.",
        evidence: `Found at https://${domain}/llms.txt (${text.length > 0 ? text.slice(0, 100) + "…" : "empty"}).`,
      };
    }

    return {
      id: "llms_txt",
      label: "llms.txt",
      status: "warn",
      hypothesis: "No llms.txt found. This file helps AI models understand what your site offers and how to cite it.",
      evidence: `GET https://${domain}/llms.txt returned ${res.status}.`,
    };
  } catch {
    return {
      id: "llms_txt",
      label: "llms.txt",
      status: "unknown",
      hypothesis: "Could not check for llms.txt.",
      evidence: "Request failed or timed out.",
      couldNotCheck: "Site was unreachable for this check.",
    };
  }
}

function checkCitationFootprint(
  sourceList: SourceEntry[],
  brandName: string,
): DiagnosticCheck {
  const total = sourceList.length;
  const onSources = sourceList.filter(s => s.brandPresent).length;

  if (total === 0) {
    return {
      id: "citation_footprint",
      label: "Citation footprint",
      status: "unknown",
      hypothesis: "No sources were cited in the AI answers.",
      evidence: "Zero citations collected — not enough data to assess.",
      couldNotCheck: "No citations to evaluate.",
    };
  }

  const pct = Math.round((onSources / total) * 100);

  if (pct >= 30) {
    return {
      id: "citation_footprint",
      label: "Citation footprint",
      status: "pass",
      hypothesis: `${brandName} appears on ${pct}% of cited sources — good citation presence.`,
      evidence: `${onSources} of ${total} cited websites mention your brand.`,
    };
  }

  if (pct > 0) {
    return {
      id: "citation_footprint",
      label: "Citation footprint",
      status: "warn",
      hypothesis: `${brandName} appears on only ${pct}% of cited sources — limited citation presence.`,
      evidence: `${onSources} of ${total} cited websites mention your brand. The remaining ${total - onSources} sites are your gap list.`,
    };
  }

  return {
    id: "citation_footprint",
    label: "Citation footprint",
    status: "fail",
    hypothesis: `None of the ${total} cited sources mention ${brandName}. AI has no third-party evidence to cite you.`,
    evidence: `0 of ${total} cited websites mention your brand. These sites are where you need to get listed.`,
  };
}

async function checkStaleCitedPages(
  sourceList: SourceEntry[],
  brandName: string,
): Promise<DiagnosticCheck> {
  const brandSources = sourceList.filter(s => s.brandPresent).slice(0, 5);

  if (brandSources.length === 0) {
    return {
      id: "stale_pages",
      label: "Cited page freshness",
      status: "unknown",
      hypothesis: "No cited pages mention your brand — nothing to check freshness on.",
      evidence: "Zero brand-present citations.",
      couldNotCheck: "No pages that mention your brand were cited.",
    };
  }

  const pageUrls = brandSources.flatMap(s => s.urls).slice(0, 5);
  const staleThreshold = Date.now() - 180 * 24 * 60 * 60 * 1000;
  const results: { url: string; lastModified: string | null; stale: boolean }[] = [];

  for (const url of pageUrls) {
    try {
      const res = await fetch(url, {
        method: "HEAD",
        signal: AbortSignal.timeout(5000),
        redirect: "follow",
      });
      const lm = res.headers.get("last-modified");
      if (lm) {
        const date = new Date(lm).getTime();
        results.push({ url, lastModified: lm, stale: date < staleThreshold });
      } else {
        results.push({ url, lastModified: null, stale: false });
      }
    } catch {
      results.push({ url, lastModified: null, stale: false });
    }
  }

  const staleCount = results.filter(r => r.stale).length;
  const withDates = results.filter(r => r.lastModified);

  if (withDates.length === 0) {
    return {
      id: "stale_pages",
      label: "Cited page freshness",
      status: "unknown",
      hypothesis: "Could not determine page freshness — no Last-Modified headers returned.",
      evidence: `Checked ${pageUrls.length} page(s) that mention ${brandName}. None returned a Last-Modified header.`,
      couldNotCheck: "Pages did not report their last update date.",
    };
  }

  if (staleCount === 0) {
    return {
      id: "stale_pages",
      label: "Cited page freshness",
      status: "pass",
      hypothesis: "Pages that cite you are recently updated.",
      evidence: `Checked ${withDates.length} page(s) with dates — all updated within the last 6 months.`,
    };
  }

  const staleDomains = results.filter(r => r.stale).map(r => {
    try { return new URL(r.url).hostname; } catch { return r.url; }
  }).join(", ");
  return {
    id: "stale_pages",
    label: "Cited page freshness",
    status: "warn",
    hypothesis: `${staleCount} of ${withDates.length} cited pages mentioning you are over 6 months old. Stale pages may carry outdated information about your product.`,
    evidence: `Stale: ${staleDomains}.`,
  };
}

function buildCitationGapSummary(
  sourceList: SourceEntry[],
  competitors: string[],
): string | null {
  const competitorSources = sourceList.filter(
    s => !s.brandPresent && competitors.some(c =>
      s.titles?.some(t => t.toLowerCase().includes(c.toLowerCase())) ||
      s.domain.toLowerCase().includes(c.toLowerCase().replace(/\s+/g, ""))
    ),
  );

  if (competitorSources.length === 0) return null;

  const domains = [...new Set(competitorSources.map(s => s.domain))].slice(0, 4);
  return `This answer cited ${sourceList.length} pages. ${competitorSources.length} of them name a competitor. You are on none of them. Key domains: ${domains.join(", ")}.`;
}

export async function runDiagnostics(
  domain: string,
  brandName: string,
  sourceList: SourceEntry[],
  competitors: string[],
): Promise<DiagnosticsResult> {
  const [crawlerCheck, schemaCheck, llmsCheck, staleCheck] = await Promise.all([
    checkCrawlerAccess(domain),
    checkSchema(domain),
    checkLlmsTxt(domain),
    checkStaleCitedPages(sourceList, brandName),
  ]);

  const footprintCheck = checkCitationFootprint(sourceList, brandName);
  const citationGapSummary = buildCitationGapSummary(sourceList, competitors);

  return {
    checks: [crawlerCheck, schemaCheck, llmsCheck, footprintCheck, staleCheck],
    citationGapSummary,
  };
}
