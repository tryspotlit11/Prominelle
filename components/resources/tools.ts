import type { ToolId } from "@/lib/tools";

/* The free-tool catalogue, as the marketing pages describe it. The tools'
   behaviour lives in lib/tools.ts and app/api/tools — this file is copy
   only, so the index, each tool page and the "more tools" row all say the
   same thing about the same tool. */
/* the file checks, plus the calculators and the finder, which run in their own pages */
export type FreeToolId = ToolId | "visibility-checker" | "question-finder" | "claude-skill" | "cost-calculator" | "fee-calculator";

export type ToolMeta = {
  id: FreeToolId;
  href: string;
  name: string;
  /** One line: the value, in the reader's words. */
  line: string;
  badge?: string;
  /** Short category tag on the index card. */
  category: string;
  /** The verb on the card: the same words as the tool button. */
  verb: string;
};

export const TOOLS: ToolMeta[] = [
  {
    id: "visibility-checker",
    href: "/tools/chatgpt-visibility-checker",
    name: "ChatGPT checker",
    line: "Look up any software in real ChatGPT answers we saved.",
    category: "Visibility",
    verb: "Look it up",
  },
  {
    id: "ai-crawler-check",
    href: "/tools/ai-crawler-check",
    name: "AI crawler check",
    line: "See whether GPTBot, ClaudeBot and PerplexityBot can reach your site.",
    badge: "Start here",
    category: "Access",
    verb: "Check my site",
  },
  {
    id: "robots-txt",
    href: "/tools/robots-txt",
    name: "robots.txt for AI",
    line: "Get the exact lines that let blocked AI crawlers back in.",
    category: "Rules",
    verb: "Generate rules",
  },
  {
    id: "llms-txt",
    href: "/tools/llms-txt",
    name: "llms.txt checker",
    line: "Check your llms.txt, then draft a better one for AI models.",
    category: "Describe",
    verb: "Check llms.txt",
  },
  {
    id: "schema-generator",
    href: "/tools/schema-generator",
    name: "Organization schema",
    line: "Generate valid JSON-LD that tells machines who you are.",
    category: "Describe",
    verb: "Generate schema",
  },
  {
    id: "question-finder",
    href: "/tools/buyer-question-finder",
    name: "Buyer question finder",
    line: "Get the questions buyers may ask AI about a product like yours.",
    category: "Questions",
    verb: "Find questions",
  },
  {
    id: "claude-skill",
    href: "/tools/claude-seo-skill",
    name: "Claude SEO skill",
    line: "Teach Claude to audit your site for AI search. One small file.",
    category: "Audit",
    verb: "Get the skill",
  },
  {
    id: "cost-calculator",
    href: "/tools/ai-visibility-cost-calculator",
    name: "AI visibility cost calculator",
    line: "Compare what 16 AI visibility tools charge for what you need.",
    category: "Budget",
    verb: "Compare prices",
  },
  {
    id: "fee-calculator",
    href: "/tools/saas-payment-fee-calculator",
    name: "SaaS payment fee calculator",
    line: "See what Stripe, Paddle, Polar and others take from your sales.",
    category: "Budget",
    verb: "Compare fees",
  },
];
