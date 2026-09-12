import { assertPublicHost } from "@/lib/net-guard";
import { BOT_REGISTRY, searchBots, type BotEntry } from "./bots";

export interface BotFetchResult {
  bot: string;
  cls: BotEntry["cls"];
  operator: string;
  status: number;
  blocked: boolean;
  ttfbMs: number;
  wafVendor: string | null;
  redirectChain: string[];
  finalUrl: string;
  error: string | null;
}

export interface PageFetchSummary {
  url: string;
  results: BotFetchResult[];
  browserStatus: number;
  browserTtfbMs: number;
  softBlocked: boolean;
}

const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

async function fetchAsBot(
  url: string,
  bot: BotEntry,
): Promise<BotFetchResult> {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent": bot.ua,
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
    });

    const ttfbMs = Date.now() - start;
    const status = res.status;
    const blocked = status === 403 || status === 401 || status === 451 || status === 429;
    const wafVendor = detectWaf(res.headers, status);
    await res.text().catch(() => {});

    return {
      bot: bot.name,
      cls: bot.cls,
      operator: bot.operator,
      status,
      blocked,
      ttfbMs,
      wafVendor,
      redirectChain: [],
      finalUrl: res.url || url,
      error: null,
    };
  } catch (err) {
    return {
      bot: bot.name,
      cls: bot.cls,
      operator: bot.operator,
      status: 0,
      blocked: false,
      ttfbMs: Date.now() - start,
      wafVendor: null,
      redirectChain: [],
      finalUrl: url,
      error: err instanceof Error ? err.message : "fetch failed",
    };
  }
}

async function fetchAsChrome(
  url: string,
): Promise<{ status: number; ttfbMs: number; bodyLength: number }> {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": CHROME_UA, Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
    });
    const body = await res.text();
    return { status: res.status, ttfbMs: Date.now() - start, bodyLength: body.length };
  } catch {
    return { status: 0, ttfbMs: Date.now() - start, bodyLength: 0 };
  }
}

function detectWaf(
  headers: Headers,
  status: number,
): string | null {
  if (headers.get("cf-ray") && status === 403) return "Cloudflare";
  if (headers.get("cf-mitigated")) return "Cloudflare";
  if (headers.get("x-sucuri-id")) return "Sucuri";
  if (headers.get("x-akamai-transformed")) return "Akamai";
  if (headers.get("server")?.toLowerCase().includes("cloudflare")) {
    if (status === 403 || status === 503) return "Cloudflare";
  }
  if (headers.get("server")?.toLowerCase().includes("awselb")) return "AWS WAF";
  return null;
}

export async function fetchBotMatrix(
  url: string,
  bots?: BotEntry[],
): Promise<PageFetchSummary> {
  const hostname = new URL(url).hostname;
  await assertPublicHost(hostname);

  const botsToTest = bots ?? [...searchBots(), ...BOT_REGISTRY.filter(b => b.cls === "user")];
  const limitedBots = botsToTest.slice(0, 16);

  const [botResults, chromeResult] = await Promise.all([
    Promise.all(limitedBots.map((bot) => fetchAsBot(url, bot))),
    fetchAsChrome(url),
  ]);

  const softBlocked = botResults.some(
    (r) =>
      r.cls === "search" &&
      !r.blocked &&
      r.status === 200 &&
      chromeResult.status === 200 &&
      chromeResult.bodyLength > 1000 &&
      r.status !== chromeResult.status,
  );

  return {
    url,
    results: botResults,
    browserStatus: chromeResult.status,
    browserTtfbMs: chromeResult.ttfbMs,
    softBlocked,
  };
}
