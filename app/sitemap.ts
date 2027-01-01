import type { MetadataRoute } from "next";
import { DOCS } from "@/lib/docs";
import { FREE_TOOLS } from "@/lib/free-tools/catalog";
import { GUIDES } from "@/lib/guides";
import { SHORTLISTS } from "@/lib/shortlists";
import { siteOrigin } from "@/lib/site-url";

/* Public pages only. The signed-in app, the APIs and auth screens are not
   listed (and robots.ts keeps crawlers out of them). */
const PAGES: [path: string, changed: string][] = [
  /* The date is the last real change to that page's words or data. Update it
     only when the page really changes: Google ignores dates it can't trust. */
  ["", "2026-12-31"],
  ["/for", "2026-12-31"],
  ["/for/saas", "2026-12-31"],
  ["/for/online-businesses", "2026-12-31"],
  ["/for/online-brands", "2026-12-31"],
  ["/for/founders", "2026-12-31"],
  ["/for/marketers", "2027-01-02"],
  ["/for/seo-teams", "2026-12-31"],
  ["/pricing", "2026-12-26"],
  /* "/demo" is noindex (app/demo/page.tsx), so it stays out */
  ["/about", "2026-12-31"],
  ["/method", "2026-12-26"],
  ["/chatgpt-rank-tracker", "2027-01-02"],
  ["/gemini-visibility-tracker", "2027-01-02"],
  ["/google-ai-mode-visibility-tracker", "2027-01-02"],
  ["/compare", "2027-01-02"],
  ["/compare/peec", "2026-12-30"],
  ["/compare/otterly", "2026-12-30"],
  ["/compare/searchable", "2026-12-30"],
  ["/compare/semrush", "2026-12-30"],
  ["/compare/ahrefs-brand-radar", "2026-12-30"],
  ["/compare/scrunch", "2026-12-30"],
  ["/compare/ziptie", "2026-12-30"],
  ["/compare/rankscale", "2026-12-30"],
  ["/compare/se-visible", "2026-12-30"],
  ["/compare/athenahq", "2026-12-30"],
  ["/compare/hubspot-aeo", "2026-12-30"],
  ["/compare/profound", "2026-12-31"],
  ["/compare/aiclicks", "2026-12-31"],
  ["/compare/llmrefs", "2026-12-31"],
  ["/compare/chatgpt-business-hub", "2026-12-31"],
  ["/research", "2027-01-02"],
  ["/research/chatgpt-vs-gemini-vs-ai-mode", "2027-01-02"],
  ["/research/ai-visibility-benchmarks", "2027-01-02"],
  ["/research/what-works-in-ai-search", "2027-01-02"],
  ["/research/ai-visibility-statistics", "2026-12-31"],
  ["/research/chatgpt-first-pick", "2026-12-31"],
  ["/research/chatgpt-software-picks", "2026-12-26"],
  ["/shortlists", "2026-12-31"],
  ["/blog", "2027-01-02"],
  ["/docs", "2026-12-26"],
  ["/changelog", "2026-12-26"],
  ["/contact", "2026-12-26"],
  ["/ai-facts", "2026-12-31"],
  ["/tools", "2027-01-02"],
  ["/tools/buyer-question-finder", "2026-12-31"],
  ["/tools/claude-seo-skill", "2026-12-31"],
  ["/product/mcp", "2027-01-02"],
  ["/tools/ai-visibility-cost-calculator", "2026-12-31"],
  ["/tools/chatgpt-visibility-checker", "2026-12-31"],
  ["/tools/ai-crawler-check", "2026-12-26"],
  ["/tools/llms-txt", "2026-12-26"],
  ["/tools/robots-txt", "2026-12-26"],
  ["/tools/schema-generator", "2026-12-26"],
  ["/product/visibility", "2027-01-02"],
  ["/product/sources", "2027-01-02"],
  ["/product/fix", "2027-01-02"],
  ["/product/content", "2027-01-02"],
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteOrigin();
  return [
    ...PAGES.map(([p, changed]) => ({
      url: `${base}${p}`,
      lastModified: new Date(`${changed}T00:00:00Z`),
      priority: p === "" ? 1 : p === "/pricing" ? 0.9 : 0.7,
    })),
    ...FREE_TOOLS.map((t) => ({
      url: `${base}/tools/${t.slug}`,
      lastModified: new Date("2027-01-02T00:00:00Z"),
      priority: 0.6,
    })),
    ...GUIDES.map((g) => ({
      url: `${base}/blog/${g.slug}`,
      lastModified: new Date(`${g.updated ?? g.published}T00:00:00Z`),
      priority: 0.6,
    })),
    ...SHORTLISTS.map((s) => ({
      url: `${base}/shortlists/${s.slug}`,
      lastModified: new Date(`${s.modified}T00:00:00Z`),
      priority: 0.6,
    })),
    ...DOCS.map((d) => ({
      url: `${base}/docs/${d.slug}`,
      lastModified: new Date(`${d.updated}T00:00:00Z`),
      priority: 0.5,
    })),
  ];
}
