/* Reads one page's HTML into plain facts. Every page check builds on this. */

import * as cheerio from "cheerio";
import type { Page } from "./http";
import { rootDomain } from "./http";
import { wordsOf } from "./text";

export type LinkRef = { href: string; text: string; internal: boolean; nofollow: boolean };

export type Facts = {
  url: string;
  host: string;
  title: string;
  titleCount: number;
  description: string;
  descriptionCount: number;
  canonical: string;
  lang: string;
  robots: string;
  noindex: boolean;
  nosnippet: boolean;
  viewport: string;
  charset: boolean;
  favicon: boolean;
  og: Record<string, string>;
  twitter: Record<string, string>;
  headings: { level: number; text: string }[];
  text: string;
  /** text inside <main>/<article>, or the page without header, nav, footer */
  mainText: string;
  words: number;
  images: { src: string; alt: string | null; sized: boolean; lazy: boolean }[];
  links: LinkRef[];
  schemaTypes: string[];
  schemaErrors: number;
  schemaRaw: Record<string, unknown>[];
  scripts: number;
  styles: number;
  blockingScripts: number;
  generator: string;
  hasMain: boolean;
  paragraphs: string[];
  /** the first real paragraph after the H1 */
  intro: string;
  lists: number;
  tables: number;
};

/* Cloudflare hides mail addresses behind this text */
const squash = (s: string) => s.replace(/\[email\s*protected\]/gi, " ").replace(/\s+/g, " ").trim();

type Node = { type: string; data?: string; name?: string; children?: Node[] };
const INLINE = new Set(["a", "abbr", "b", "bdi", "cite", "code", "em", "i", "kbd", "mark", "q", "s", "small", "span", "strong", "sub", "sup", "u", "font", "wbr"]);

/** Text as a reader sees it. A space goes between blocks, so "One</p><p>Two"
    is two words, and "re<b>do</b>" stays one. */
function textOf(nodes: Node[]): string {
  const out: string[] = [];
  const walk = (n: Node) => {
    if (n.type === "text") out.push(n.data ?? "");
    else if (n.children) {
      const gap = !INLINE.has(n.name ?? "");
      if (gap) out.push(" ");
      n.children.forEach(walk);
      if (gap) out.push(" ");
    }
  };
  nodes.forEach(walk);
  return squash(out.join(""));
}
const visible = ($: cheerio.CheerioAPI, sel: string) => textOf($(sel).first().toArray() as unknown as Node[]);

function typesIn(node: unknown, out: string[], raw: Record<string, unknown>[], depth = 0) {
  if (depth > 6 || !node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const n of node) typesIn(n, out, raw, depth + 1);
    return;
  }
  const o = node as Record<string, unknown>;
  const t = o["@type"];
  if (t) {
    for (const x of Array.isArray(t) ? t : [t]) if (typeof x === "string") out.push(x);
    raw.push(o);
  }
  for (const k of Object.keys(o)) if (typeof o[k] === "object") typesIn(o[k], out, raw, depth + 1);
}

export function readFacts(page: Page): Facts {
  const $ = cheerio.load(page.html);
  const url = new URL(page.url);

  const types: string[] = [];
  const raw: Record<string, unknown>[] = [];
  let schemaErrors = 0;
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      typesIn(JSON.parse($(el).text()), types, raw);
    } catch {
      schemaErrors++;
    }
  });

  const scripts = $("script[src]").length;
  const blockingScripts = $("head script[src]").filter((_, el) => {
    const a = el.attribs;
    return a.async === undefined && a.defer === undefined && a.type !== "module";
  }).length;
  const styles = $('link[rel~="stylesheet"]').length;

  const metas = (attr: string, prefix: string) => {
    const out: Record<string, string> = {};
    $(`meta[${attr}^="${prefix}"]`).each((_, el) => {
      const k = el.attribs[attr];
      if (k && out[k] === undefined) out[k] = squash(el.attribs.content ?? "");
    });
    return out;
  };

  const base = (() => {
    try {
      return new URL($("base[href]").attr("href") ?? "", url);
    } catch {
      return url;
    }
  })();
  const abs = (h: string) => {
    try {
      return new URL(h, base).href;
    } catch {
      return "";
    }
  };

  const root = rootDomain(url.hostname);
  const links: LinkRef[] = [];
  $("a[href]").each((_, el) => {
    const h = el.attribs.href.trim();
    if (!h || /^(#|mailto:|tel:|javascript:|data:|sms:|whatsapp:)/i.test(h)) return;
    const href = abs(h);
    if (!/^https?:/.test(href)) return;
    const u = new URL(href);
    u.hash = "";
    links.push({
      href: u.href,
      text: textOf([el as unknown as Node]) || $(el).find("img[alt]").attr("alt") || el.attribs["aria-label"] || "",
      internal: rootDomain(u.hostname) === root,
      nofollow: /nofollow/i.test(el.attribs.rel ?? ""),
    });
  });

  const images = $("img")
    .toArray()
    .map((el) => ({
      src: abs(el.attribs.src ?? el.attribs["data-src"] ?? ""),
      alt: el.attribs.alt ?? null,
      sized: Boolean(el.attribs.width && el.attribs.height) || /aspect-ratio|height\s*:/.test(el.attribs.style ?? ""),
      lazy: el.attribs.loading === "lazy",
    }));

  const robots = [$('meta[name="robots" i]').attr("content"), $('meta[name="googlebot" i]').attr("content"), page.headers["x-robots-tag"]].filter(Boolean).join(", ").toLowerCase();

  const facts = {
    title: squash($("head title").first().text() || $("title").first().text()),
    titleCount: $("head title").length,
    description: squash($('meta[name="description" i]').first().attr("content") ?? ""),
    descriptionCount: $('meta[name="description" i]').length,
    canonical: $('link[rel="canonical"]').first().attr("href") ?? "",
    lang: $("html").attr("lang") ?? "",
    viewport: $('meta[name="viewport"]').attr("content") ?? "",
    charset: $("meta[charset]").length > 0 || /charset=/i.test(page.headers["content-type"] ?? "") || /charset=/i.test($('meta[http-equiv="Content-Type" i]').attr("content") ?? ""),
    favicon: $('link[rel~="icon"]').length > 0,
    og: metas("property", "og:"),
    twitter: { ...metas("property", "twitter:"), ...metas("name", "twitter:") },
    generator: $('meta[name="generator" i]').first().attr("content") ?? "",
  };

  /* from here on only what a reader sees */
  $("script, style, noscript, template, svg, iframe").remove();
  const headings = $("h1,h2,h3,h4,h5,h6")
    .toArray()
    .map((el) => ({ level: Number(el.tagName[1]), text: textOf([el as unknown as Node]) || ($(el).find("img[alt]").attr("alt") ?? "") }));
  const text = visible($, "body");
  const hasMain = $("main, article, [role=main]").length > 0;
  const paragraphs = $("p").toArray().map((el) => textOf([el as unknown as Node])).filter(Boolean);
  /* the first real paragraph after the page's H1, not a banner above it */
  let intro = "";
  let past = $("h1").length === 0;
  for (const el of $("h1, p").toArray()) {
    if (el.tagName === "h1") past = true;
    else if (past && !$(el).closest("nav, aside, footer, blockquote, figure").length) {
      const t = textOf([el as unknown as Node]);
      if (wordsOf(t).length >= 12) {
        intro = t;
        break;
      }
    }
  }
  const lists = $("ul, ol").length;
  const tables = $("table").length;
  let mainText = hasMain ? visible($, $("main, [role=main]").length ? "main, [role=main]" : "article") : "";
  if (wordsOf(mainText).length < 60) {
    $("header, nav, footer, aside").remove();
    mainText = visible($, "body") || text;
  }

  return {
    ...facts,
    url: page.url,
    host: url.hostname,
    canonical: facts.canonical ? abs(facts.canonical) : "",
    robots,
    noindex: /\bnoindex\b|\bnone\b/.test(robots),
    nosnippet: /nosnippet|max-snippet\s*:\s*0\b/.test(robots),
    headings,
    text,
    mainText,
    words: wordsOf(text).length,
    images,
    links,
    schemaTypes: [...new Set(types)],
    schemaErrors,
    schemaRaw: raw,
    scripts,
    styles,
    blockingScripts,
    hasMain,
    paragraphs,
    intro,
    lists,
    tables,
  };
}
