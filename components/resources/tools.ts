import type { ToolId } from "@/lib/tools";

/* The free-tool catalogue, as the marketing pages describe it. The tools'
   behaviour lives in lib/tools.ts and app/api/tools — this file is copy
   only, so the index, each tool page and the "more tools" row all say the
   same thing about the same tool. */
export type ToolMeta = {
  id: ToolId;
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
    name: "llms.txt generator",
    line: "Draft a plain-text summary of your site for AI models.",
    category: "Describe",
    verb: "Generate llms.txt",
  },
  {
    id: "schema-generator",
    href: "/tools/schema-generator",
    name: "Organization schema",
    line: "Generate valid JSON-LD that tells machines who you are.",
    category: "Describe",
    verb: "Generate schema",
  },
];
