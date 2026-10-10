import { GUIDES } from "@/lib/guides";

/* RSS 2.0 for the blog. Static: built from lib/guides at build time. */
export const dynamic = "force-static";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://reachradar.vercel.app").replace(/\/$/, "");
  const items = GUIDES.map(
    (g) => `    <item>
      <title>${esc(g.title)}</title>
      <link>${site}/blog/${g.slug}</link>
      <guid>${site}/blog/${g.slug}</guid>
      <pubDate>${new Date(`${g.published}T00:00:00Z`).toUTCString()}</pubDate>
      <category>${esc(g.category)}</category>
      <description>${esc(g.excerpt)}</description>
    </item>`,
  ).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Spotlit Blog</title>
    <link>${site}/blog</link>
    <description>Research and how-tos on AI visibility.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
