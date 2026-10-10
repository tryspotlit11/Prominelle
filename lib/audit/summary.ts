/* What a site check means, in one place (pure: used by the Site check page,
   the Overview alert and the worklist). Only crawlers that feed AI ANSWERS
   count as a problem — search indexes and live "user" fetchers. Blocking a
   training crawler is a legitimate choice, never an alarm. */

import { BOT_REGISTRY } from "./bots";
import type { AuditCheck } from "./checks/access";

const ANSWER_BOTS = new Set(BOT_REGISTRY.filter((b) => b.cls === "search" || b.cls === "user").map((b) => b.name));

export const ANSWER_BOT_COUNT = ANSWER_BOTS.size;

/* AI answer crawlers that robots.txt or the server keeps out. */
export function blockedAnswerBots(checks: AuditCheck[]): string[] {
  const out = new Set<string>();
  const a1 = checks.find((c) => c.id === "A1");
  for (const n of ((a1?.evidence as Record<string, unknown>)?.blockedSearch as string[] | undefined) ?? [])
    if (ANSWER_BOTS.has(n)) out.add(n);
  const a2 = checks.find((c) => c.id === "A2");
  for (const b of ((a2?.evidence as Record<string, unknown>)?.blockedBots as { bot: string }[] | undefined) ?? [])
    if (ANSWER_BOTS.has(b.bot)) out.add(b.bot);
  return [...out];
}

/* "OAI-SearchBot" → "ChatGPT search", for people who don't know bot names. */
const PRODUCT: Record<string, string> = {
  "OAI-SearchBot": "ChatGPT search",
  "ChatGPT-User": "ChatGPT",
  "Claude-SearchBot": "Claude search",
  "Claude-User": "Claude",
  PerplexityBot: "Perplexity",
  "Perplexity-User": "Perplexity",
  Googlebot: "Google AI Overviews",
  Bingbot: "Copilot (Bing)",
};

export function productNames(bots: string[]): string[] {
  return [...new Set(bots.map((b) => PRODUCT[b] ?? b))];
}

const SEVERITY_RANK: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
const STATUS_RANK: Record<string, number> = { fail: 0, warn: 1 };

/* Checks that need doing, worst first. */
export function problemsFirst(checks: AuditCheck[]): AuditCheck[] {
  return checks
    .filter((c) => c.status === "fail" || c.status === "warn")
    .sort(
      (a, b) =>
        (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9) ||
        (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9),
    );
}
