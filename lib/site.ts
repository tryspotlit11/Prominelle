/* Read the brand's own homepage.

   This is the step that was missing. The old pipeline spent a Tavily credit
   asking the web "what is ahrefs.com?" and got back "software" — while
   ahrefs.com's own <title> says "Ahrefs — SEO Tools & Marketing Software".
   The site already states its category, audience and features; nobody was
   looking.

   A plain GET costs no API credit, so this is strictly cheaper than the
   search it replaces. */

export interface SiteSignal {
  title: string;
  description: string;
  h1: string;
  /* nav labels double as the product's own feature vocabulary —
     "Backlink Checker", "Rank Tracker", "Site Audit" */
  nav: string[];
  /* schema.org SoftwareApplication.applicationCategory when present */
  schemaCategory: string;
  ok: boolean;
}

const EMPTY: SiteSignal = {
  title: "",
  description: "",
  h1: "",
  nav: [],
  schemaCategory: "",
  ok: false,
};

function decode(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(s: string): string {
  return decode(s.replace(/<[^>]*>/g, " "));
}

function meta(html: string, name: string): string {
  /* attribute order varies, so match the tag then pull content out of it */
  const re = new RegExp(
    `<meta[^>]*(?:name|property)=["']${name}["'][^>]*>`,
    "i",
  );
  const tag = html.match(re)?.[0];
  if (!tag) return "";
  return decode(tag.match(/content=["']([^"']*)["']/i)?.[1] ?? "");
}

export async function fetchSiteSignal(domain: string): Promise<SiteSignal> {
  const url = `https://${domain}`;

  let html: string;
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: {
        /* plenty of marketing sites 403 an unknown agent */
        "User-Agent":
          "Mozilla/5.0 (compatible; ReachRadar/1.0; +https://reachradar.app)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return EMPTY;
    html = (await res.text()).slice(0, 400_000);
  } catch {
    /* blocked, timed out, or no DNS — the caller falls back to search */
    return EMPTY;
  }

  const head = html.slice(0, 120_000);

  const title = decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const description =
    meta(head, "description") || meta(head, "og:description") || "";
  const h1 = stripTags(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "");

  /* nav labels: the site's own feature vocabulary. Many marketing sites use
     <header> rather than <nav>, and some ship both, so take whichever
     blocks exist and let the length filter below discard prose. */
  const navBlock = [
    ...html.matchAll(/<(nav|header)\b[\s\S]{0,20000}?<\/\1>/gi),
  ]
    .slice(0, 3)
    .map((m) => m[0])
    .join(" ");
  const nav = [
    ...new Set(
      [...navBlock.matchAll(/<a[^>]*>([\s\S]*?)<\/a>/gi)]
        .map((m) => stripTags(m[1]))
        .filter((t) => t.length > 2 && t.length < 32 && /[a-z]/i.test(t)),
    ),
  ].slice(0, 16);

  let schemaCategory = "";
  for (const m of html.matchAll(
    /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    const found = m[1].match(/"applicationCategory"\s*:\s*"([^"]+)"/i)?.[1];
    if (found) {
      schemaCategory = decode(found);
      break;
    }
  }

  const ok = Boolean(title || description || h1);
  return { title, description, h1, nav, schemaCategory, ok };
}

/* One compact string for the LLM to read. Keeping it short matters: a whole
   homepage of marketing copy buries the two lines that actually name the
   category. */
export function signalText(s: SiteSignal, domain: string): string {
  const parts = [
    `DOMAIN: ${domain}`,
    s.title && `TITLE: ${s.title}`,
    s.description && `DESCRIPTION: ${s.description}`,
    s.h1 && `HEADLINE: ${s.h1}`,
    s.schemaCategory && `SCHEMA CATEGORY: ${s.schemaCategory}`,
    s.nav.length > 0 && `NAV: ${s.nav.join(" · ")}`,
  ].filter(Boolean);
  return parts.join("\n");
}
