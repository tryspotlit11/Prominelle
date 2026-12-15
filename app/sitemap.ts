import type { MetadataRoute } from "next";
import { DOCS } from "@/lib/docs";
import { GUIDES } from "@/lib/guides";
import { SHORTLIST } from "@/lib/shortlist";
import { siteOrigin } from "@/lib/site-url";

/* Public pages only. The signed-in app, the APIs and auth screens are not
   listed (and robots.ts keeps crawlers out of them). */
const PAGES = [
  "",
  "/pricing",
  /* "/demo" is noindex (app/demo/page.tsx), so it stays out */
  "/about",
  "/method",
  "/compare",
  "/compare/profound",
  "/compare/aiclicks",
  "/compare/llmrefs",
  "/compare/chatgpt-business-hub",
  "/research",
  "/chatgpt-shortlist",
  "/blog",
  "/docs",
  "/changelog",
  "/contact",
  "/ai-facts",
  "/tools",
  "/tools/chatgpt-visibility-checker",
  "/tools/ai-crawler-check",
  "/tools/llms-txt",
  "/tools/robots-txt",
  "/tools/schema-generator",
  "/product/visibility",
  "/product/sources",
  "/product/fix",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteOrigin();
  return [
    ...PAGES.map((p) => ({
      url: `${base}${p}`,
      priority: p === "" ? 1 : p === "/pricing" ? 0.9 : 0.7,
    })),
    ...GUIDES.map((g) => ({
      url: `${base}/blog/${g.slug}`,
      lastModified: new Date(`${g.published}T00:00:00Z`),
      priority: 0.6,
    })),
    ...SHORTLIST.map((p) => ({
      url: `${base}/chatgpt-shortlist/${p.slug}`,
      lastModified: new Date(p.collectedAt),
      priority: 0.6,
    })),
    ...DOCS.map((d) => ({
      url: `${base}/docs/${d.slug}`,
      lastModified: new Date(`${d.updated}T00:00:00Z`),
      priority: 0.5,
    })),
  ];
}
