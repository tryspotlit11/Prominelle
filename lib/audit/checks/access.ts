import { BOT_REGISTRY, type BotEntry, type BotClass } from "../bots";
import { fetchAndParseRobots, type RobotsResult } from "../robots";
import { fetchBotMatrix, type BotFetchResult, type PageFetchSummary } from "../fetch";
import { parseHtml, type PageStructure } from "../parse";
import { safeFetch } from "@/lib/net-guard";

export type CheckStatus = "pass" | "warn" | "fail" | "unknown";
export type Severity = "critical" | "high" | "medium" | "low";

export interface AuditCheck {
  id: string;
  label: string;
  status: CheckStatus;
  severity: Severity;
  evidence: Record<string, unknown>;
  artefact: { type: string; content: string } | null;
}

// ── A1: robots.txt verdict per bot ─────────────────────────────────────

export function checkRobots(robots: RobotsResult): AuditCheck {
  if (!robots.exists) {
    return {
      id: "A1",
      label: "robots.txt",
      status: "warn",
      severity: "medium",
      evidence: { detail: "No robots.txt found. All bots are allowed by default." },
      artefact: null,
    };
  }

  const blocked = robots.verdicts.filter((v) => !v.allowed);
  const searchBlocked = blocked.filter((v) => {
    const bot = BOT_REGISTRY.find((b) => b.name === v.bot);
    return bot?.cls === "search";
  });

  if (searchBlocked.length > 0) {
    const names = searchBlocked.map((v) => v.bot);
    return {
      id: "A1",
      label: "robots.txt",
      status: "fail",
      severity: "critical",
      evidence: {
        blockedSearch: names,
        blockedTotal: blocked.length,
        detail: `${names.join(", ")} blocked in robots.txt. These bots build the index AI uses for citations.`,
      },
      artefact: {
        type: "robots-txt",
        content: names
          .map((n) => `User-agent: ${n}\nAllow: /`)
          .join("\n\n"),
      },
    };
  }

  if (blocked.length > 0) {
    const names = blocked.map((v) => v.bot);
    return {
      id: "A1",
      label: "robots.txt",
      status: "pass",
      severity: "low",
      evidence: {
        blockedTraining: names,
        detail: `Only training bots blocked (${names.join(", ")}). Search bots are allowed. This is fine.`,
      },
      artefact: null,
    };
  }

  return {
    id: "A1",
    label: "robots.txt",
    status: "pass",
    severity: "low",
    evidence: { detail: "All bots allowed in robots.txt." },
    artefact: null,
  };
}

// ── A2: Live GET per bot (HTTP blocks + WAF) ───────────────────────────

export function checkLiveAccess(fetchSummary: PageFetchSummary): AuditCheck {
  const blocked = fetchSummary.results.filter((r) => r.blocked);
  const searchBlocked = blocked.filter((r) => r.cls === "search");
  const wafVendors = [
    ...new Set(fetchSummary.results.map((r) => r.wafVendor).filter((v): v is string => v != null)),
  ];

  if (searchBlocked.length > 0) {
    return {
      id: "A2",
      label: "Live bot access",
      status: "fail",
      severity: "critical",
      evidence: {
        blockedBots: searchBlocked.map((r) => ({
          bot: r.bot,
          status: r.status,
          waf: r.wafVendor,
        })),
        wafVendors,
        detail: `${searchBlocked.map((r) => r.bot).join(", ")} blocked by HTTP ${searchBlocked[0].status}${wafVendors.length ? ` (${wafVendors.join(", ")})` : ""}.`,
      },
      artefact: wafVendors.length
        ? { type: "waf-allow-rule", content: generateWafFix(wafVendors[0], searchBlocked) }
        : null,
    };
  }

  if (blocked.length > 0) {
    return {
      id: "A2",
      label: "Live bot access",
      status: "warn",
      severity: "medium",
      evidence: {
        blockedBots: blocked.map((r) => ({ bot: r.bot, status: r.status })),
        detail: `${blocked.length} non-search bot(s) blocked.`,
      },
      artefact: null,
    };
  }

  return {
    id: "A2",
    label: "Live bot access",
    status: "pass",
    severity: "low",
    evidence: {
      detail: fetchSummary.results.some((r) => r.rateLimited)
        ? `No bot is blocked. The site slowed some of our test requests (HTTP 429), which is normal for a busy site.`
        : `All tested bots received HTTP 200.`,
      testedCount: fetchSummary.results.length,
    },
    artefact: null,
  };
}

// ── A3: Bot-vs-browser diff (soft block / cloaking) ────────────────────

export function checkBotBrowserDiff(fetchSummary: PageFetchSummary): AuditCheck {
  if (fetchSummary.browserStatus === 0) {
    return {
      id: "A3",
      label: "Bot vs browser",
      status: "unknown",
      severity: "high",
      evidence: { detail: "Could not fetch page as a browser to compare." },
      artefact: null,
    };
  }

  const searchBots = fetchSummary.results.filter((r) => r.cls === "search");
  /* a throttled test (429 twice) says nothing about the bot itself */
  const divergent = searchBots.filter(
    (r) => r.status !== fetchSummary.browserStatus && r.status !== 0 && !r.rateLimited,
  );

  if (divergent.length > 0) {
    return {
      id: "A3",
      label: "Bot vs browser",
      status: "fail",
      severity: "high",
      evidence: {
        browserStatus: fetchSummary.browserStatus,
        divergent: divergent.map((r) => ({ bot: r.bot, status: r.status })),
        detail: `${divergent.map((r) => r.bot).join(", ")} get HTTP ${divergent[0].status} while Chrome gets ${fetchSummary.browserStatus}. This is a silent soft-block.`,
      },
      artefact: null,
    };
  }

  return {
    id: "A3",
    label: "Bot vs browser",
    status: "pass",
    severity: "low",
    evidence: { detail: "Search bots and browser receive the same HTTP status." },
    artefact: null,
  };
}

// ── A4: meta robots / nosnippet (kills AI Overviews) ───────────────────

export function checkMetaRobots(page: PageStructure): AuditCheck {
  const { meta } = page;

  if (meta.noindex) {
    return {
      id: "A4",
      label: "Meta robots / nosnippet",
      status: "fail",
      severity: "critical",
      evidence: {
        robotsMeta: meta.robotsMeta,
        detail: "Page has noindex — it will not appear in Google, Bing, or AI Overviews.",
      },
      artefact: {
        type: "meta-robots",
        content: '<meta name="robots" content="index, follow">',
      },
    };
  }

  if (meta.nosnippet || meta.maxSnippet === 0) {
    return {
      id: "A4",
      label: "Meta robots / nosnippet",
      status: "fail",
      severity: "critical",
      evidence: {
        robotsMeta: meta.robotsMeta,
        nosnippet: meta.nosnippet,
        maxSnippet: meta.maxSnippet,
        detail: "Page has nosnippet or max-snippet:0 — Google AI Overviews and AI Mode cannot quote it. This is the #1 silent killer of AI visibility.",
      },
      artefact: {
        type: "meta-robots",
        content: '<meta name="robots" content="index, follow, max-snippet:-1">',
      },
    };
  }

  if (meta.datanosnippet) {
    return {
      id: "A4",
      label: "Meta robots / nosnippet",
      status: "warn",
      severity: "high",
      evidence: {
        detail: "Some content is marked data-nosnippet. Google AI may skip those sections.",
      },
      artefact: null,
    };
  }

  return {
    id: "A4",
    label: "Meta robots / nosnippet",
    status: "pass",
    severity: "low",
    evidence: { detail: "No blocking meta directives. AI can index and quote this page." },
    artefact: null,
  };
}

// ── A5: Canonical ──────────────────────────────────────────────────────

export function checkCanonical(
  page: PageStructure,
  pageUrl: string,
): AuditCheck {
  const { canonical } = page.meta;

  if (!canonical) {
    return {
      id: "A5",
      label: "Canonical tag",
      status: "warn",
      severity: "medium",
      evidence: { detail: "No canonical tag found. Duplicate content may confuse search engines." },
      artefact: {
        type: "meta-robots",
        content: `<link rel="canonical" href="${pageUrl}">`,
      },
    };
  }

  try {
    const canonicalUrl = new URL(canonical, pageUrl);
    const currentUrl = new URL(pageUrl);
    if (
      canonicalUrl.pathname.replace(/\/$/, "") !==
      currentUrl.pathname.replace(/\/$/, "")
    ) {
      return {
        id: "A5",
        label: "Canonical tag",
        status: "warn",
        severity: "medium",
        evidence: {
          canonical,
          pageUrl,
          detail: "Canonical points to a different URL. This page may not be indexed.",
        },
        artefact: null,
      };
    }
  } catch {
    return {
      id: "A5",
      label: "Canonical tag",
      status: "warn",
      severity: "medium",
      evidence: { detail: "Canonical URL is malformed." },
      artefact: null,
    };
  }

  return {
    id: "A5",
    label: "Canonical tag",
    status: "pass",
    severity: "low",
    evidence: { detail: "Self-referencing canonical tag present." },
    artefact: null,
  };
}

// ── A6: Sitemap ────────────────────────────────────────────────────────

export function checkSitemap(
  robots: RobotsResult,
  sitemapFound: boolean,
  pageUrl: string,
  discoveredPages: { url: string }[],
): AuditCheck {
  if (!sitemapFound) {
    return {
      id: "A6",
      label: "Sitemap",
      status: "warn",
      severity: "medium",
      evidence: { detail: "No sitemap found. Bots may miss important pages." },
      artefact: null,
    };
  }

  const normalizedPage = pageUrl.replace(/\/$/, "").toLowerCase();
  const inSitemap = discoveredPages.some(
    (p) => p.url.replace(/\/$/, "").toLowerCase() === normalizedPage,
  );

  if (!inSitemap) {
    return {
      id: "A6",
      label: "Sitemap",
      status: "warn",
      severity: "medium",
      evidence: { detail: "Sitemap exists but this page is not listed in it." },
      artefact: null,
    };
  }

  return {
    id: "A6",
    label: "Sitemap",
    status: "pass",
    severity: "low",
    evidence: {
      detail: `Sitemap found with ${discoveredPages.length} URL(s). Page is listed.`,
    },
    artefact: null,
  };
}

// ── A7: llms.txt ───────────────────────────────────────────────────────

export async function checkLlmsTxt(domain: string): Promise<AuditCheck> {
  try {
    const { ok, body } = await safeFetch(`https://${domain}/llms.txt`, {
      timeoutMs: 6000,
      maxBytes: 50_000,
    });

    if (ok && body.trim()) {
      return {
        id: "A7",
        label: "llms.txt",
        status: "pass",
        severity: "low",
        evidence: {
          preview: body.slice(0, 200),
          detail: "llms.txt found. AI models can reference your site structure.",
        },
        artefact: null,
      };
    }

    return {
      id: "A7",
      label: "llms.txt",
      status: "warn",
      severity: "low",
      evidence: { detail: "No llms.txt found. Optional but recommended." },
      artefact: null,
    };
  } catch {
    return {
      id: "A7",
      label: "llms.txt",
      status: "unknown",
      severity: "low",
      evidence: { detail: "Could not check llms.txt." },
      artefact: null,
    };
  }
}

// ── A8: TTFB (speed) ──────────────────────────────────────────────────

export function checkTtfb(fetchSummary: PageFetchSummary): AuditCheck {
  const searchResults = fetchSummary.results.filter(
    (r) => r.cls === "search" && r.status > 0,
  );

  if (searchResults.length === 0) {
    return {
      id: "A8",
      label: "Response time (TTFB)",
      status: "unknown",
      severity: "high",
      evidence: { detail: "No successful search-bot fetches to measure." },
      artefact: null,
    };
  }

  const avgTtfb = Math.round(
    searchResults.reduce((sum, r) => sum + r.ttfbMs, 0) / searchResults.length,
  );

  if (avgTtfb > 3000) {
    return {
      id: "A8",
      label: "Response time (TTFB)",
      status: "fail",
      severity: "high",
      evidence: {
        avgTtfbMs: avgTtfb,
        detail: `Average TTFB ${avgTtfb}ms. ChatGPT search abandons pages over 3s. AI bots will skip your site.`,
      },
      artefact: null,
    };
  }

  if (avgTtfb > 1000) {
    return {
      id: "A8",
      label: "Response time (TTFB)",
      status: "warn",
      severity: "medium",
      evidence: {
        avgTtfbMs: avgTtfb,
        detail: `Average TTFB ${avgTtfb}ms. Under 1s is ideal for AI bots.`,
      },
      artefact: null,
    };
  }

  return {
    id: "A8",
    label: "Response time (TTFB)",
    status: "pass",
    severity: "low",
    evidence: {
      avgTtfbMs: avgTtfb,
      detail: `Average TTFB ${avgTtfb}ms. Fast enough for all AI bots.`,
    },
    artefact: null,
  };
}

// ── Helpers ─────────────────────────────────────────────────────────────

function generateWafFix(vendor: string, blocked: BotFetchResult[]): string {
  const botNames = blocked.map((r) => r.bot);

  if (vendor === "Cloudflare") {
    return `# Cloudflare WAF — allow search bots
# Go to Security > WAF > Custom Rules
# Create a rule:
#   Field: User Agent
#   Operator: contains
#   Values: ${botNames.join(", ")}
#   Action: Skip (all remaining rules)
#
# Or use the API:
# Allowlist these bot IPs:
${blocked
  .map((r) => {
    const bot = BOT_REGISTRY.find((b) => b.name === r.bot);
    return bot?.ipListUrl ? `# ${r.bot}: ${bot.ipListUrl}` : `# ${r.bot}: (check operator docs)`;
  })
  .join("\n")}`;
  }

  return `# ${vendor} WAF — allow these AI search bots:
${botNames.map((n) => `# - ${n}`).join("\n")}
# Check your ${vendor} dashboard for bot management / allow rules.`;
}

// ── Run all access checks for a page ────────────────────────────────────

export interface AccessCheckInput {
  domain: string;
  pageUrl: string;
  robots: RobotsResult;
  fetchSummary: PageFetchSummary;
  pageStructure: PageStructure;
  sitemapFound: boolean;
  discoveredPages: { url: string }[];
}

export async function runAccessChecks(
  input: AccessCheckInput,
): Promise<AuditCheck[]> {
  const checks: AuditCheck[] = [
    checkRobots(input.robots),
    checkLiveAccess(input.fetchSummary),
    checkBotBrowserDiff(input.fetchSummary),
    checkMetaRobots(input.pageStructure),
    checkCanonical(input.pageStructure, input.pageUrl),
    checkSitemap(input.robots, input.sitemapFound, input.pageUrl, input.discoveredPages),
    await checkLlmsTxt(input.domain),
    checkTtfb(input.fetchSummary),
  ];

  return checks;
}
