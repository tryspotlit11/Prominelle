/* Read the brand's own website — homepage + up to 6 sub-pages.

   v1 read title + meta description + first H1 = 264 characters on a typical
   marketing site. That is 1.5% of the visible text. The LLM was asked to
   extract six fields from one sentence and it did what anyone would: cut the
   sentence into pieces.

   v2 reads headings, body text, JSON-LD, and linked sub-pages. Zero API
   credits — every fetch is a plain GET. */

export interface SiteSignal {
  title: string;
  description: string;
  h1: string;
  headings: string[];
  bodyText: string;
  nav: string[];
  schemaCategory: string;
  schemaName: string;
  schemaDescription: string;
  subPages: SubPageSignal[];
  ok: boolean;
}

export interface SubPageSignal {
  url: string;
  type: string;
  title: string;
  headings: string[];
  bodySnippet: string;
}

const EMPTY: SiteSignal = {
  title: "",
  description: "",
  h1: "",
  headings: [],
  bodyText: "",
  nav: [],
  schemaCategory: "",
  schemaName: "",
  schemaDescription: "",
  subPages: [],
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
  const re = new RegExp(
    `<meta[^>]*(?:name|property)=["']${name}["'][^>]*>`,
    "i",
  );
  const tag = html.match(re)?.[0];
  if (!tag) return "";
  return decode(tag.match(/content=["']([^"']*)["']/i)?.[1] ?? "");
}

function extractHeadings(html: string, limit = 25): string[] {
  return [...html.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi)]
    .map((m) => stripTags(m[2]))
    .filter((h) => h.length > 4 && h.length < 120)
    .slice(0, limit);
}

function extractBodyText(html: string, limit = 6000): string {
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<(nav|header|footer)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return visible.slice(0, limit);
}

const FETCH_HEADERS = {
  "User-Agent": "Mozilla/5.0 (compatible; Prominelle/1.0; +https://prominelle.com)",
  Accept: "text/html,application/xhtml+xml",
};

const SUB_PAGE_PATTERNS = [
  { type: "use-case", re: /\/(use-?cases?|solutions?|for-)\b/i },
  { type: "feature", re: /\/(features?|product|platform|tools?)\b/i },
  { type: "pricing", re: /\/(pricing|plans?)\b/i },
  { type: "comparison", re: /\/(compare|vs|alternative)/i },
  /* who actually buys it and what it plugs into: the two things buyers put
     in their questions ("for real estate agents", "that works with Shopify") */
  { type: "customers", re: /\/(customers?|industr(y|ies)|case-?stud(y|ies)|who-we-serve|clients)\b/i },
  { type: "integrations", re: /\/(integrations?|apps|marketplace|connect)\b/i },
];

function findSubPageUrls(html: string, domain: string): { url: string; type: string }[] {
  const internal = [...html.matchAll(/href=["'](\/[^"'#?][^"']*?)["']/g)]
    .map((m) => m[1])
    .filter((u) => u.length > 1 && u.length < 120);

  const found: { url: string; type: string }[] = [];
  const seenTypes = new Set<string>();

  for (const path of internal) {
    for (const { type, re } of SUB_PAGE_PATTERNS) {
      if (seenTypes.has(type)) continue;
      if (re.test(path)) {
        found.push({ url: `https://${domain}${path}`, type });
        seenTypes.add(type);
        break;
      }
    }
    if (found.length >= 6) break;
  }

  return found;
}

async function fetchSubPage(
  url: string,
  type: string,
): Promise<SubPageSignal | null> {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: FETCH_HEADERS,
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const html = (await res.text()).slice(0, 200_000);

    const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const headings = extractHeadings(html, 10);
    const bodySnippet = extractBodyText(html, 2000);

    return { url, type, title, headings, bodySnippet };
  } catch {
    return null;
  }
}

export async function fetchSiteSignal(domain: string): Promise<SiteSignal> {
  const url = `https://${domain}`;

  let html: string;
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: FETCH_HEADERS,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return EMPTY;
    html = (await res.text()).slice(0, 400_000);
  } catch {
    return EMPTY;
  }

  const head = html.slice(0, 120_000);

  const title = decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const description =
    meta(head, "description") || meta(head, "og:description") || "";
  const h1 = stripTags(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "");

  const headings = extractHeadings(html);
  const bodyText = extractBodyText(html);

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
  let schemaName = "";
  let schemaDescription = "";
  for (const m of html.matchAll(
    /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    const block = m[1];
    if (!schemaCategory) {
      const cat = block.match(/"applicationCategory"\s*:\s*"([^"]+)"/i)?.[1];
      if (cat) schemaCategory = decode(cat);
    }
    if (!schemaName) {
      const n = block.match(/"name"\s*:\s*"([^"]+)"/i)?.[1];
      if (n) schemaName = decode(n);
    }
    if (!schemaDescription) {
      const d = block.match(/"description"\s*:\s*"([^"]+)"/i)?.[1];
      if (d) schemaDescription = decode(d);
    }
  }

  const subPageLinks = findSubPageUrls(html, domain);
  const subPages = (
    await Promise.all(subPageLinks.map((l) => fetchSubPage(l.url, l.type)))
  ).filter((p): p is SubPageSignal => p !== null);

  const ok = Boolean(title || description || h1);
  return {
    title,
    description,
    h1,
    headings,
    bodyText,
    nav,
    schemaCategory,
    schemaName,
    schemaDescription,
    subPages,
    ok,
  };
}

export function signalText(s: SiteSignal, domain: string): string {
  const parts = [
    `DOMAIN: ${domain}`,
    s.title && `TITLE: ${s.title}`,
    s.description && `DESCRIPTION: ${s.description}`,
    s.h1 && `HEADLINE: ${s.h1}`,
    s.schemaCategory && `SCHEMA CATEGORY: ${s.schemaCategory}`,
    s.schemaName && `SCHEMA NAME: ${s.schemaName}`,
    s.schemaDescription && `SCHEMA DESCRIPTION: ${s.schemaDescription}`,
    s.nav.length > 0 && `NAV: ${s.nav.join(" · ")}`,
    s.headings.length > 0 && `HEADINGS:\n${s.headings.map((h) => `  - ${h}`).join("\n")}`,
    s.bodyText && `BODY TEXT (first ${s.bodyText.length} chars):\n${s.bodyText}`,
  ].filter(Boolean);

  for (const sp of s.subPages) {
    parts.push(
      `\nSUB-PAGE [${sp.type}]: ${sp.url}` +
        (sp.title ? `\n  TITLE: ${sp.title}` : "") +
        (sp.headings.length > 0
          ? `\n  HEADINGS: ${sp.headings.join(" · ")}`
          : "") +
        (sp.bodySnippet
          ? `\n  BODY: ${sp.bodySnippet.slice(0, 800)}`
          : ""),
    );
  }

  return parts.join("\n");
}
