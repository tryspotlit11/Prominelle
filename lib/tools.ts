/* ── Free tools engine ───────────────────────────────────────────────────
   These reuse the generators the paid scan already runs — they are
   deterministic and need no LLM call, which is why they can be free and
   instant.

   The strategy: we give away the artefact. What we sell is the thing an
   artefact cannot tell you — whether it worked. That is the outcome
   ledger, and it needs a scan.
   ───────────────────────────────────────────────────────────────────── */

import { cleanDomain } from "@/lib/derive";
import { assertPublicHost } from "@/lib/net-guard";
import {
  generateJsonLd,
  generateLlmsTxt,
  generateRobotsPatch,
} from "@/lib/artefacts";
import type { Artefact } from "@/lib/artefacts";
import type { BotCrawlResult } from "@/lib/diagnostics";

export type ToolId =
  | "ai-crawler-check"
  | "llms-txt"
  | "schema-generator"
  | "robots-txt";

const AI_BOTS: { name: string; ua: string }[] = [
  { name: "GPTBot", ua: "Mozilla/5.0 AppleWebKit/537.36 (compatible; GPTBot/1.0)" },
  { name: "ChatGPT-User", ua: "Mozilla/5.0 AppleWebKit/537.36 (compatible; ChatGPT-User/1.0)" },
  { name: "OAI-SearchBot", ua: "Mozilla/5.0 (compatible; OAI-SearchBot/1.0)" },
  { name: "ClaudeBot", ua: "Mozilla/5.0 (compatible; ClaudeBot/1.0)" },
  { name: "PerplexityBot", ua: "Mozilla/5.0 (compatible; PerplexityBot/1.0)" },
  { name: "Googlebot", ua: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" },
];

const ROBOTS_BOTS = [...AI_BOTS.map(b => b.name), "Google-Extended"];

async function headAs(
  url: string,
  ua: string,
): Promise<{ status: number; blocked: boolean }> {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      headers: { "User-Agent": ua },
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
    });
    return {
      status: res.status,
      blocked: res.status === 403 || res.status === 401 || res.status === 451,
    };
  } catch {
    return { status: 0, blocked: false };
  }
}

async function readRobots(domain: string): Promise<{
  exists: boolean;
  blockedBots: string[];
  raw: string;
}> {
  try {
    const res = await fetch(`https://${domain}/robots.txt`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { exists: false, blockedBots: [], raw: "" };
    const text = await res.text();

    const blockedBots: string[] = [];
    for (const bot of ROBOTS_BOTS) {
      const pattern = new RegExp(
        `User-agent:\\s*${bot}[\\s\\S]*?Disallow:\\s*/`,
        "i",
      );
      if (pattern.test(text)) blockedBots.push(bot);
    }
    return { exists: true, blockedBots, raw: text.slice(0, 4000) };
  } catch {
    return { exists: false, blockedBots: [], raw: "" };
  }
}

export interface CrawlerCheckResult {
  domain: string;
  robotsTxtExists: boolean;
  bots: BotCrawlResult[];
  blockedCount: number;
  patch: Artefact | null;
}

export async function runCrawlerCheck(
  rawDomain: string,
): Promise<CrawlerCheckResult> {
  const domain = cleanDomain(rawDomain);
  await assertPublicHost(domain);

  const url = `https://${domain}`;
  const robots = await readRobots(domain);

  const results = await Promise.all(
    AI_BOTS.map(async bot => {
      const r = await headAs(url, bot.ua);
      return {
        name: bot.name,
        httpStatus: r.status,
        httpBlocked: r.blocked,
        robotsBlocked: robots.blockedBots.includes(bot.name),
      } satisfies BotCrawlResult;
    }),
  );

  const blocked = results.filter(b => b.httpBlocked || b.robotsBlocked);

  return {
    domain,
    robotsTxtExists: robots.exists,
    bots: results,
    blockedCount: blocked.length,
    patch: blocked.length > 0 ? generateRobotsPatch(domain, results) : null,
  };
}

/** Minimal brand read for the generator tools — title + meta description
    only. Deliberately not the full deriveBrandInfo: no LLM, no search. */
async function readBrandBasics(domain: string): Promise<{
  brandName: string;
  description: string;
}> {
  const fallback = {
    brandName: domain.replace(/\.\w+$/, ""),
    description: "",
  };

  try {
    const res = await fetch(`https://${domain}`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; Spotlit/1.0)" },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return fallback;
    const html = (await res.text()).slice(0, 200_000);

    const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim();
    const desc = html
      .match(
        /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i,
      )?.[1]
      ?.trim();

    return {
      brandName: title?.split(/[|–—-]/)[0].trim() || fallback.brandName,
      description: desc || "",
    };
  } catch {
    return fallback;
  }
}

export interface GeneratorResult {
  domain: string;
  brandName: string;
  artefact: Artefact;
  /** True when we read the site; false when we fell back to the domain. */
  derivedFromSite: boolean;
}

/* What the site already publishes at /llms.txt. Most people who reach the
   tool search "llms.txt checker" (Search Console, 13 Dec 2026: the page's
   top query), so we check the live file before drafting one. The checks
   follow the llmstxt.org proposal: an H1 name, a "> " summary and markdown
   links. */
export interface LlmsTxtCheck {
  found: boolean;
  /** HTTP status of /llms.txt; 0 when it could not be fetched */
  status: number;
  hasTitle: boolean;
  hasSummary: boolean;
  linkCount: number;
  bytes: number;
}

async function checkLlmsTxt(domain: string): Promise<LlmsTxtCheck> {
  const none = { found: false, status: 0, hasTitle: false, hasSummary: false, linkCount: 0, bytes: 0 };
  try {
    const res = await fetch(`https://${domain}/llms.txt`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; Spotlit/1.0)" },
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
    });
    const text = (await res.text()).slice(0, 100_000);
    /* a 200 that is really the site's HTML page is not an llms.txt */
    const html = /text\/html/i.test(res.headers.get("content-type") || "") || /^\s*<(!doctype|html)/i.test(text);
    if (!res.ok || html || !text.trim()) return { ...none, status: res.status };
    return {
      found: true,
      status: res.status,
      hasTitle: /^#\s+\S/m.test(text),
      hasSummary: /^>\s+\S/m.test(text),
      linkCount: (text.match(/\[[^\]]+\]\([^)]+\)/g) || []).length,
      bytes: text.length,
    };
  } catch {
    return none;
  }
}

export async function runLlmsTxt(
  rawDomain: string,
): Promise<GeneratorResult & { existing: LlmsTxtCheck }> {
  const domain = cleanDomain(rawDomain);
  await assertPublicHost(domain);

  const [basics, existing] = await Promise.all([readBrandBasics(domain), checkLlmsTxt(domain)]);
  return {
    domain,
    existing,
    brandName: basics.brandName,
    derivedFromSite: Boolean(basics.description),
    artefact: generateLlmsTxt(
      basics.brandName,
      domain,
      "business",
      basics.description || undefined,
    ),
  };
}

export async function runSchemaGenerator(
  rawDomain: string,
): Promise<GeneratorResult> {
  const domain = cleanDomain(rawDomain);
  await assertPublicHost(domain);

  const basics = await readBrandBasics(domain);
  return {
    domain,
    brandName: basics.brandName,
    derivedFromSite: Boolean(basics.description),
    artefact: generateJsonLd(
      basics.brandName,
      domain,
      "business",
      basics.description || undefined,
    ),
  };
}
