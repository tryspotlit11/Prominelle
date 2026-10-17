/* ── Reading a web page for content work ────────────────────────────────
   One fetch + parse used three ways: learning from the pages ChatGPT cites
   (headings, length, type, facts), and reading the person's own page when
   they ask to improve it (as markdown). Every fetch goes through
   safeFetch, so a URL can never reach a private network.
   ───────────────────────────────────────────────────────────────────── */

import * as cheerio from "cheerio";
import { safeFetch } from "@/lib/net-guard";
import { SHOP_FACT } from "./checks";
import type { Fact } from "./types";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

export interface ReadPage {
  url: string;
  domain: string;
  title: string;
  /** the page's own summary (meta description) */
  description: string;
  headings: string[];
  words: number;
  type: string;
  /** main text, shortened (what the outline model reads) */
  excerpt: string;
  facts: Fact[];
  /** the page's main content as markdown (for "improve my page") */
  markdown: string;
}

const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/* What kind of page this is, from where it lives and how it's written.
   The new page's format follows the kinds ChatGPT cites. */
export function pageType(url: string, title: string, headings: string[]): string {
  const host = hostOf(url);
  const path = (() => {
    try {
      return new URL(url).pathname.toLowerCase();
    } catch {
      return "";
    }
  })();
  const t = `${title} ${headings.slice(0, 6).join(" ")}`.toLowerCase();
  if (/(^|\.)reddit\.com$|(^|\.)quora\.com$|forum|community\./.test(host)) return "Forum";
  if (/(^|\.)youtube\.com$|youtu\.be$/.test(host)) return "Video";
  if (/\bvs\.?\b|versus|compared|comparison/.test(t) || /-vs-/.test(path)) return "Comparison";
  if (/alternatives?\b/.test(t) || /alternative/.test(path)) return "Alternatives";
  /* a shop or tool page says "best" too; its path gives it away */
  if (/\/(product|products|pricing|features|shop|collections?|p|tools?|app)\//.test(`${path}/`) || path === "/" || path === "") return "Product page";
  if (/\b\d{1,2}\s+(best|top|great)\b|\btop \d{1,2}\b|\bbest [\w\s'-]{2,50}\b(for|in|of|to)\b/.test(t) || /\/best-|-best-/.test(path)) return "Listicle";
  if (/\breview\b|\btested\b|hands-on/.test(t)) return "Review";
  if (/\bhow to\b|\bguide\b|\bwhat is\b|\bsteps?\b|\btips\b|\bexplained\b/.test(t)) return "Guide";
  return "Article";
}

const FACT = /(\d[\d,.]*\s?(%|percent|x\b|times|million|billion|thousand|users|customers|people|hours|minutes|days|weeks|years|stars))|[$€£]\s?\d|\b(19|20)\d{2}\b/i;
const NOISE = /cookie|privacy|subscribe|newsletter|sign up|log in|terms of|all rights|copyright|javascript|\b(\d+% off|discount|coupon|promo|free shipping|shop now|add to cart|checkout|exclusive|order now|track your|powered by|limited time)\b/i;
const SHOP = SHOP_FACT;

/* A fact is a real sentence: mostly lower-case words, not a banner. */
function isSentence(s: string): boolean {
  const words = s.split(/\s+/);
  if (words.length < 8) return false;
  const letters = s.replace(/[^\p{L}]/gu, "");
  const upper = s.replace(/[^\p{Lu}]/gu, "").length;
  return letters.length > 0 && upper / letters.length < 0.25 && words.filter((w) => /^[a-z]/.test(w)).length >= 4;
}

export async function readPage(url: string, opts: { timeoutMs?: number } = {}): Promise<ReadPage | null> {
  try {
    const res = await safeFetch(url, {
      timeoutMs: opts.timeoutMs ?? 8000,
      maxBytes: 1_500_000,
      headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" },
    });
    if (!res.ok || !/<html|<body|<h1|<p/i.test(res.body.slice(0, 5000))) return null;
    const $ = cheerio.load(res.body);
    const title = squash($("meta[property='og:title']").attr("content") || $("title").first().text() || $("h1").first().text());
    const description = squash($("meta[name='description']").attr("content") || $("meta[property='og:description']").attr("content") || "");
    $("script,style,noscript,svg,iframe,form,nav,footer,header,aside,[role=navigation],[aria-hidden=true]").remove();
    /* the main content: the <main> or <article> holding most of the text.
       Shops wrap each product card in an <article>, so "the first article"
       would be a 40-word card. */
    const bodyLen = squash($("body").text()).length || 1;
    const candidates = [$("main").first(), ...$("article").toArray().map((el) => $(el))].filter((c) => c.length);
    const best = candidates
      .map((c) => ({ c, len: squash(c.text()).length }))
      .sort((a, b) => b.len - a.len)[0];
    const root = best && best.len >= bodyLen * 0.4 ? best.c : $("body");

    const headings: string[] = [];
    root.find("h2,h3").each((_, el) => {
      const h = squash($(el).text());
      if (h && h.length <= 140 && headings.length < 24) headings.push(h);
    });

    /* main text + markdown in reading order */
    const md: string[] = [];
    const textParts: string[] = [];
    root.find("h1,h2,h3,h4,p,li,table").each((_, el) => {
      const tag = (el as { tagName?: string }).tagName?.toLowerCase() ?? "";
      if (tag === "table") {
        const rows: string[][] = [];
        $(el)
          .find("tr")
          .each((__, tr) => {
            const cells = $(tr)
              .find("th,td")
              .map((___, c) => squash($(c).text()).replace(/\|/g, "/"))
              .get();
            if (cells.length) rows.push(cells);
          });
        if (rows.length >= 2 && rows.length <= 40) {
          const w = Math.max(...rows.map((r) => r.length));
          const pad = (r: string[]) => `| ${Array.from({ length: w }, (_, i) => r[i] ?? "").join(" | ")} |`;
          md.push([pad(rows[0]), `|${" --- |".repeat(w)}`, ...rows.slice(1).map(pad)].join("\n"));
        }
        return;
      }
      /* skip text inside tables (read above) and nested list noise */
      if ($(el).parents("table").length) return;
      const t = squash($(el).text());
      if (!t || t.length < 2) return;
      if (/^h[1-4]$/.test(tag)) md.push(`${"#".repeat(Math.max(2, Number(tag[1])))} ${clip(t, 140)}`);
      else if (tag === "li") {
        if ($(el).find("p").length) return;
        md.push(`- ${t}`);
      } else md.push(t);
      if (tag === "p" || tag === "li") textParts.push(t);
    });
    const mainText = textParts.join(" ");
    const words = mainText ? mainText.split(/\s+/).length : 0;
    if (words < 60) return null;

    const facts: Fact[] = [];
    const domain = hostOf(res.finalUrl || url);
    for (const s of mainText.replace(/([.!?])\s+/g, "$1\n").split("\n")) {
      const sentence = s.trim();
      if (sentence.length < 50 || sentence.length > 260 || !FACT.test(sentence) || NOISE.test(sentence) || SHOP.test(sentence) || !isSentence(sentence)) continue;
      facts.push({ text: sentence, url: res.finalUrl || url, domain });
      if (facts.length >= 3) break;
    }

    return {
      url: res.finalUrl || url,
      domain,
      title: clip(title || domain, 160),
      description: clip(description, 220),
      headings,
      words,
      type: pageType(res.finalUrl || url, title, headings),
      excerpt: clip(mainText, 1400),
      facts,
      markdown: clip(md.join("\n\n"), 24_000),
    };
  } catch {
    return null;
  }
}
