import { AI_TOOLS } from "./data/ai";
import { AUTHORITY_TOOLS } from "./data/authority";
import { CONTENT_TOOLS } from "./data/content";
import { DOMAIN_TOOLS } from "./data/domain";
import { KEYWORD_TOOLS } from "./data/keywords";
import { SEO_TOOLS } from "./data/seo";
import { WRITING_TOOLS } from "./data/writing";
import type { Category, FreeTool } from "./types";

/* Every free tool on the site. The ones in lib/free-tools/data share the page
   app/tools/[slug]; the older ones in HAND_MADE have a folder of their own. */

export const FREE_TOOLS: FreeTool[] = [...AI_TOOLS, ...AUTHORITY_TOOLS, ...SEO_TOOLS, ...KEYWORD_TOOLS, ...CONTENT_TOOLS, ...DOMAIN_TOOLS, ...WRITING_TOOLS];

const BY_SLUG = new Map(FREE_TOOLS.map((t) => [t.slug, t]));
export const findTool = (slug: string) => BY_SLUG.get(slug);

export type ToolCard = { slug: string; name: string; line: string; category: Category };

const HAND_MADE: ToolCard[] = [
  { slug: "chatgpt-visibility-checker", name: "ChatGPT visibility checker", line: "Does ChatGPT name this software? Look it up.", category: "ai-visibility" },
  { slug: "ai-crawler-check", name: "AI crawler check", line: "Can ChatGPT, Claude and Perplexity reach your site?", category: "ai-visibility" },
  { slug: "buyer-question-finder", name: "Buyer question finder", line: "The questions buyers may ask AI about your product.", category: "ai-visibility" },
  { slug: "llms-txt", name: "llms.txt checker and generator", line: "Check your llms.txt, or get a first draft.", category: "ai-visibility" },
  { slug: "schema-generator", name: "Organization schema generator", line: "Code that tells machines who you are.", category: "ai-visibility" },
  { slug: "robots-txt", name: "robots.txt for AI bots", line: "The exact lines that let blocked AI bots back in.", category: "ai-visibility" },
  { slug: "claude-seo-skill", name: "Claude SEO skill", line: "Teach Claude to audit your site for AI search.", category: "ai-visibility" },
  { slug: "ai-visibility-cost-calculator", name: "AI visibility cost calculator", line: "What 16 AI visibility tools cost for your needs.", category: "ai-visibility" },
];

export const ALL_TOOLS: ToolCard[] = [...HAND_MADE, ...FREE_TOOLS.map(({ slug, name, line, category }) => ({ slug, name, line, category }))];
const CARD = new Map(ALL_TOOLS.map((t) => [t.slug, t]));
export const toolCard = (slug: string) => CARD.get(slug);

export const CATEGORIES: { id: Category; label: string; intro: string }[] = [
  { id: "ai-visibility", label: "AI visibility", intro: "Can AI apps reach, read and quote your site?" },
  { id: "seo", label: "SEO and website", intro: "Find and fix what holds a page back in Google." },
  { id: "keywords", label: "Keywords", intro: "See what people really type into search." },
  { id: "content", label: "Text and content", intro: "Measure a text and see what is missing." },
  { id: "domain", label: "Domain and hosting", intro: "Look behind any website." },
  { id: "writing", label: "Writing", intro: "First drafts and better versions of your text." },
];

export const categoryOf = (id: Category) => CATEGORIES.find((c) => c.id === id)!;
