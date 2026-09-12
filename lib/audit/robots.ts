import robotsParser from "robots-parser";
import { safeFetch } from "@/lib/net-guard";
import { BOT_REGISTRY, type BotEntry } from "./bots";

export interface RobotsResult {
  exists: boolean;
  raw: string;
  sitemapUrls: string[];
  verdicts: RobotVerdict[];
}

export interface RobotVerdict {
  bot: string;
  allowed: boolean;
  line: string | null;
}

export async function fetchAndParseRobots(
  domain: string,
): Promise<RobotsResult> {
  const url = `https://${domain}/robots.txt`;

  try {
    const { ok, body } = await safeFetch(url, {
      timeoutMs: 8000,
      maxBytes: 500_000,
    });

    if (!ok || !body.trim()) {
      return { exists: false, raw: "", sitemapUrls: [], verdicts: [] };
    }

    const parser = robotsParser(url, body);
    const sitemapUrls = extractSitemaps(body);

    const verdicts: RobotVerdict[] = BOT_REGISTRY.map((bot) => {
      const allowed = parser.isAllowed(`https://${domain}/`, bot.name) ?? true;
      const line = parser.getMatchingLineNumber(`https://${domain}/`, bot.name);
      return {
        bot: bot.name,
        allowed,
        line: line ? `line ${line}` : null,
      };
    });

    return { exists: true, raw: body.slice(0, 8000), sitemapUrls, verdicts };
  } catch {
    return { exists: false, raw: "", sitemapUrls: [], verdicts: [] };
  }
}

export function checkBotAllowed(
  robotsResult: RobotsResult,
  botName: string,
  path = "/",
): boolean {
  if (!robotsResult.exists) return true;
  const verdict = robotsResult.verdicts.find((v) => v.bot === botName);
  return verdict?.allowed ?? true;
}

function extractSitemaps(robotsTxt: string): string[] {
  const urls: string[] = [];
  for (const line of robotsTxt.split("\n")) {
    const match = line.match(/^Sitemap:\s*(.+)/i);
    if (match) {
      const url = match[1].trim();
      if (url.startsWith("http")) urls.push(url);
    }
  }
  return urls;
}
