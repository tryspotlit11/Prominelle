export type BotClass = "search" | "user" | "training";

export interface BotEntry {
  name: string;
  ua: string;
  operator: string;
  cls: BotClass;
  ipListUrl?: string;
}

export const BOT_REGISTRY: BotEntry[] = [
  // ── Search-index bots (citations come from here) ──────────────────
  {
    name: "OAI-SearchBot",
    ua: "Mozilla/5.0 AppleWebKit/537.36 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)",
    operator: "OpenAI",
    cls: "search",
    ipListUrl: "https://openai.com/searchbot.json",
  },
  {
    name: "Claude-SearchBot",
    ua: "Mozilla/5.0 (compatible; Claude-SearchBot/1.0; +https://www.anthropic.com)",
    operator: "Anthropic",
    cls: "search",
  },
  {
    name: "PerplexityBot",
    ua: "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
    operator: "Perplexity",
    cls: "search",
    ipListUrl: "https://www.perplexity.ai/perplexitybot.json",
  },
  {
    name: "Googlebot",
    ua: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    operator: "Google",
    cls: "search",
  },
  {
    name: "Bingbot",
    ua: "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    operator: "Microsoft",
    cls: "search",
  },

  // ── User-fetch bots (live answer rendering) ───────────────────────
  {
    name: "ChatGPT-User",
    ua: "Mozilla/5.0 AppleWebKit/537.36 (compatible; ChatGPT-User/1.0; +https://openai.com/bot)",
    operator: "OpenAI",
    cls: "user",
  },
  {
    name: "Claude-User",
    ua: "Mozilla/5.0 (compatible; Claude-User/1.0; +https://www.anthropic.com)",
    operator: "Anthropic",
    cls: "user",
  },
  {
    name: "Perplexity-User",
    ua: "Mozilla/5.0 (compatible; Perplexity-User/1.0; +https://perplexity.ai)",
    operator: "Perplexity",
    cls: "user",
  },

  // ── Training bots (blocking is legitimate) ────────────────────────
  {
    name: "GPTBot",
    ua: "Mozilla/5.0 AppleWebKit/537.36 (compatible; GPTBot/1.0; +https://openai.com/gptbot)",
    operator: "OpenAI",
    cls: "training",
  },
  {
    name: "ClaudeBot",
    ua: "Mozilla/5.0 (compatible; ClaudeBot/1.0; +https://www.anthropic.com)",
    operator: "Anthropic",
    cls: "training",
  },
  {
    name: "Google-Extended",
    ua: "Mozilla/5.0 (compatible; Google-Extended)",
    operator: "Google",
    cls: "training",
  },
  {
    name: "CCBot",
    ua: "CCBot/2.0 (https://commoncrawl.org/faq/)",
    operator: "Common Crawl",
    cls: "training",
  },
  {
    name: "Bytespider",
    ua: "Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)",
    operator: "ByteDance",
    cls: "training",
  },
  {
    name: "meta-externalagent",
    ua: "Mozilla/5.0 (compatible; meta-externalagent/1.0; +https://developers.facebook.com)",
    operator: "Meta",
    cls: "training",
  },
  {
    name: "Amazonbot",
    ua: "Mozilla/5.0 (compatible; Amazonbot/0.1; +https://developer.amazon.com/support/amazonbot)",
    operator: "Amazon",
    cls: "training",
  },
  {
    name: "Applebot-Extended",
    ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Safari/605.1.15 (Applebot-Extended/0.1)",
    operator: "Apple",
    cls: "training",
  },
];

export const CLASS_LABELS: Record<BotClass, string> = {
  search: "Search index",
  user: "Live answer",
  training: "Training",
};

export const CLASS_DESCRIPTIONS: Record<BotClass, string> = {
  search: "Blocked here = invisible in AI answers",
  user: "Blocked here = AI can't quote your page live",
  training: "Blocking is a legitimate choice",
};

export function botsByClass(cls: BotClass): BotEntry[] {
  return BOT_REGISTRY.filter((b) => b.cls === cls);
}

export function searchBots(): BotEntry[] {
  return botsByClass("search");
}

export function allBotNames(): string[] {
  return BOT_REGISTRY.map((b) => b.name);
}
