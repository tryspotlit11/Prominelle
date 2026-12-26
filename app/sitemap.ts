import type { MetadataRoute } from "next";
import { DOCS } from "@/lib/docs";
import { GUIDES } from "@/lib/guides";
import { SHORTLISTS } from "@/lib/shortlists";
import { siteOrigin } from "@/lib/site-url";

/* Public pages only. The signed-in app, the APIs and auth screens are not
   listed (and robots.ts keeps crawlers out of them). */
const PAGES: [path: string, changed: string][] = [
  /* The date is the last real change to that page's words or data. Update it
     only when the page really changes: Google ignores dates it can't trust. */
  ["", "2026-12-26"],
  ["/pricing", "2026-12-26"],
  /* "/demo" is noindex (app/demo/page.tsx), so it stays out */
  ["/about", "2026-12-26"],
  ["/method", "2026-12-26"],
  ["/chatgpt-rank-tracker", "2026-12-26"],
  ["/compare", "2026-12-26"],
  ["/compare/profound", "2026-12-26"],
  ["/compare/aiclicks", "2026-12-26"],
  ["/compare/llmrefs", "2026-12-26"],
  ["/compare/chatgpt-business-hub", "2026-12-26"],
  ["/research", "2026-12-26"],
  ["/research/chatgpt-software-picks", "2026-12-26"],
  ["/shortlists", "2026-12-26"],
  ["/blog", "2026-12-26"],
  ["/docs", "2026-12-26"],
  ["/changelog", "2026-12-26"],
  ["/contact", "2026-12-26"],
  ["/ai-facts", "2026-12-26"],
  ["/tools", "2026-12-26"],
  ["/tools/chatgpt-visibility-checker", "2026-12-26"],
  ["/tools/ai-crawler-check", "2026-12-26"],
  ["/tools/llms-txt", "2026-12-26"],
  ["/tools/robots-txt", "2026-12-26"],
  ["/tools/schema-generator", "2026-12-26"],
  ["/product/visibility", "2026-12-26"],
  ["/product/sources", "2026-12-26"],
  ["/product/fix", "2026-12-26"],
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteOrigin();
  return [
    ...PAGES.map(([p, changed]) => ({
      url: `${base}${p}`,
      lastModified: new Date(`${changed}T00:00:00Z`),
      priority: p === "" ? 1 : p === "/pricing" ? 0.9 : 0.7,
    })),
    ...GUIDES.map((g) => ({
      url: `${base}/blog/${g.slug}`,
      lastModified: new Date(`${g.updated ?? g.published}T00:00:00Z`),
      priority: 0.6,
    })),
    ...SHORTLISTS.map((s) => ({
      url: `${base}/shortlists/${s.slug}`,
      lastModified: new Date(`${s.updated}T00:00:00Z`),
      priority: 0.6,
    })),
    ...DOCS.map((d) => ({
      url: `${base}/docs/${d.slug}`,
      lastModified: new Date(`${d.updated}T00:00:00Z`),
      priority: 0.5,
    })),
  ];
}
