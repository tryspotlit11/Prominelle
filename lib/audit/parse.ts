import * as cheerio from "cheerio";

export interface PageMeta {
  title: string | null;
  description: string | null;
  canonical: string | null;
  lang: string | null;
  ogTags: Record<string, string>;
  robotsMeta: string | null;
  noindex: boolean;
  nosnippet: boolean;
  maxSnippet: number | null;
  datanosnippet: boolean;
}

export interface HeadingNode {
  level: number;
  text: string;
}

export interface JsonLdBlock {
  type: string | null;
  raw: Record<string, unknown>;
}

export interface PageStructure {
  meta: PageMeta;
  headings: HeadingNode[];
  hasMain: boolean;
  hasArticle: boolean;
  hasNav: boolean;
  jsonLd: JsonLdBlock[];
  wordCount: number;
  rawTextLength: number;
  hasAuthor: boolean;
  hasDatePublished: boolean;
  hasDateModified: boolean;
  lastModifiedHeader: string | null;
  llmsTxtExists: boolean | null;
}

export function parseHtml(
  html: string,
  headers?: Record<string, string>,
): PageStructure {
  const $ = cheerio.load(html);

  const meta = extractMeta($, headers);
  const headings = extractHeadings($);
  const jsonLd = extractJsonLd($);

  const bodyText = $("body")
    .text()
    .replace(/\s+/g, " ")
    .trim();

  const rawHtml = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const hasAuthor =
    $('[rel="author"]').length > 0 ||
    $('[class*="author"]').length > 0 ||
    jsonLd.some((j) => j.raw.author != null);

  const hasDatePublished = jsonLd.some((j) => j.raw.datePublished != null);
  const hasDateModified = jsonLd.some((j) => j.raw.dateModified != null);

  return {
    meta,
    headings,
    hasMain: $("main").length > 0,
    hasArticle: $("article").length > 0,
    hasNav: $("nav").length > 0,
    jsonLd,
    wordCount: bodyText.split(/\s+/).filter(Boolean).length,
    rawTextLength: rawHtml.length,
    hasAuthor,
    hasDatePublished,
    hasDateModified,
    lastModifiedHeader: headers?.["last-modified"] ?? null,
    llmsTxtExists: null,
  };
}

function extractMeta(
  $: cheerio.CheerioAPI,
  headers?: Record<string, string>,
): PageMeta {
  const title = $("title").first().text().trim() || null;
  const description =
    $('meta[name="description"]').attr("content")?.trim() || null;
  const canonical = $('link[rel="canonical"]').attr("href") || null;
  const lang = $("html").attr("lang") || null;

  const ogTags: Record<string, string> = {};
  $("meta[property^='og:']").each((_, el) => {
    const prop = $(el).attr("property");
    const content = $(el).attr("content");
    if (prop && content) ogTags[prop] = content;
  });

  const robotsMeta =
    $('meta[name="robots"]').attr("content") || null;
  const xRobotsTag = headers?.["x-robots-tag"] ?? null;

  const combined = [robotsMeta, xRobotsTag].filter(Boolean).join(", ").toLowerCase();

  return {
    title,
    description,
    canonical,
    lang,
    ogTags,
    robotsMeta,
    noindex: combined.includes("noindex"),
    nosnippet: combined.includes("nosnippet"),
    maxSnippet: extractMaxSnippet(combined),
    datanosnippet: $("[data-nosnippet]").length > 0,
  };
}

function extractMaxSnippet(combined: string): number | null {
  const match = combined.match(/max-snippet\s*:\s*(-?\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

function extractHeadings($: cheerio.CheerioAPI): HeadingNode[] {
  const nodes: HeadingNode[] = [];
  $("h1, h2, h3, h4, h5, h6").each((_, el) => {
    const tag = (el as unknown as { tagName: string }).tagName;
    const level = parseInt(tag.replace("h", ""), 10);
    const text = $(el).text().trim();
    if (text) nodes.push({ level, text });
  });
  return nodes;
}

function extractJsonLd($: cheerio.CheerioAPI): JsonLdBlock[] {
  const blocks: JsonLdBlock[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const raw = JSON.parse($(el).html() || "{}");
      const type = raw["@type"] || null;
      blocks.push({ type, raw });
    } catch {
      // malformed JSON-LD — skip
    }
  });
  return blocks;
}
