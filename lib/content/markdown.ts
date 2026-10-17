/* ── Content markdown ───────────────────────────────────────────────────
   Articles are stored as plain markdown: it is what the model writes, it
   diffs and versions cleanly, and every CMS accepts it. This file turns it
   into safe HTML (preview, "copy for WordPress", .html export), splits it
   into sections for editing, and reads the FAQ out for the schema.

   Safety: every piece of text is HTML-escaped before any tag is built, and
   links keep only http(s), mailto or site-relative targets, so model output
   can never inject markup or script. Browser-safe, no dependencies.
   ───────────────────────────────────────────────────────────────────── */

import type { FaqItem } from "./types";

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function safeHref(raw: string): string | null {
  const url = raw.trim().replace(/&amp;/g, "&");
  if (/^https?:\/\//i.test(url) || /^mailto:/i.test(url) || /^\/(?!\/)/.test(url) || url.startsWith("#")) return url;
  return null;
}

/* Inline marks on one line of text: links, bold, italic, code. */
function inline(text: string): string {
  const codes: string[] = [];
  let s = text.replace(/`([^`]+)`/g, (_m, c: string) => {
    codes.push(`<code>${escapeHtml(c)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  const links: string[] = [];
  /* images first: ![alt](src "credit") — https only */
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_m, alt: string, src: string, title?: string) => {
    const url = src.trim();
    if (!/^https:\/\//i.test(url)) return escapeHtml(alt);
    links.push(
      `<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}"${title ? ` title="${escapeHtml(title)}"` : ""} loading="lazy" />`,
    );
    return `\u0001${links.length - 1}\u0001`;
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_m, label: string, href: string) => {
    const url = safeHref(href);
    const inner = marks(escapeHtml(label));
    if (!url) return inner;
    const external = /^https?:\/\//i.test(url);
    links.push(
      `<a href="${escapeHtml(url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${inner}</a>`,
    );
    return `\u0001${links.length - 1}\u0001`;
  });
  s = marks(escapeHtml(s));
  s = s.replace(/\u0001(\d+)\u0001/g, (_m, i: string) => links[Number(i)]);
  s = s.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => codes[Number(i)]);
  return s;
}

function marks(escaped: string): string {
  return escaped
    .replace(/~~([^~]+)~~/g, "<s>$1</s>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/(^|[^\w])_([^_\s][^_]*)_(?=[^\w]|$)/g, "$1<em>$2</em>");
}

const isTableRow = (l: string) => /^\s*\|.*\|\s*$/.test(l);
const isTableSep = (l: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
/* "\|" is a pipe inside a cell, not a border */
const cells = (l: string) =>
  l
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, "|"));

/** Markdown → safe HTML. `shiftH1` turns a stray H1 in the body into H2
    (the title is the page's only H1). */
export function mdToHtml(md: string, shiftH1 = true, figures = true): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push(`<p>${inline(para.join(" "))}</p>`);
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const t = line.trim();
    if (!t) {
      flush();
      continue;
    }
    const h = t.match(/^(#{1,4})\s+(.+?)\s*#*$/);
    if (h) {
      flush();
      let level = h[1].length;
      if (level === 1 && shiftH1) level = 2;
      out.push(`<h${level}>${inline(h[2])}</h${level}>`);
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(t)) {
      flush();
      out.push("<hr />");
      continue;
    }
    if (isTableRow(t) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      flush();
      const head = cells(t);
      i += 1;
      const rows: string[][] = [];
      while (i + 1 < lines.length && isTableRow(lines[i + 1])) rows.push(cells(lines[++i]));
      out.push(
        `<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows
          .map((r) => `<tr>${head.map((_, j) => `<td>${inline(r[j] ?? "")}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`,
      );
      continue;
    }
    const ul = /^[-*+]\s+(.*)$/;
    const ol = /^\d+[.)]\s+(.*)$/;
    if (ul.test(t) || ol.test(t)) {
      flush();
      const ordered = ol.test(t);
      const re = ordered ? ol : ul;
      const items: string[] = [];
      let j = i;
      while (j < lines.length) {
        const lt = lines[j].trim();
        const m = lt.match(re);
        if (m) {
          items.push(m[1]);
          j++;
        } else if (lt && items.length && /^\s{2,}\S/.test(lines[j]) && !ul.test(lt) && !ol.test(lt)) {
          items[items.length - 1] += ` ${lt}`;
          j++;
        } else break;
      }
      i = j - 1;
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag}>${items.map((it) => `<li>${inline(it)}</li>`).join("")}</${tag}>`);
      continue;
    }
    if (t.startsWith(">")) {
      flush();
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) quote.push(lines[i++].trim().replace(/^>\s?/, ""));
      i -= 1;
      out.push(`<blockquote><p>${inline(quote.join(" "))}</p></blockquote>`);
      continue;
    }
    /* an image on its own line is a figure, its credit the caption */
    const fig = t.match(/^!\[([^\]]*)\]\((https:\/\/[^)\s]+)(?:\s+"([^"]*)")?\)$/i);
    if (fig) {
      flush();
      const img = `<img src="${escapeHtml(fig[2])}" alt="${escapeHtml(fig[1])}"${fig[3] ? ` title="${escapeHtml(fig[3])}"` : ""} loading="lazy" />`;
      /* the editor keeps the credit as the image's title, not a caption */
      out.push(figures ? `<figure>${img}${fig[3] ? `<figcaption>${escapeHtml(fig[3])}</figcaption>` : ""}</figure>` : img);
      continue;
    }
    para.push(t);
  }
  flush();
  return out.join("\n");
}

/* ── Blocks: the unit Auto-Optimize and link insertion change ──────── */

/** Paragraphs, headings, lists and tables, in order (split on blank lines). */
export function splitBlocks(md: string): string[] {
  return md
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
}

export function joinBlocks(blocks: string[]): string {
  return blocks.filter((b) => b.trim()).join("\n\n");
}

/** Plain text, for counting and checks. */
export function plainText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    .replace(/[|*_`>#]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function wordCount(md: string): number {
  const t = plainText(md);
  return t ? t.split(" ").filter((w) => /[\p{L}\p{N}]/u.test(w)).length : 0;
}

/* ── Sections: the unit people edit and ask AI to change ──────────── */

export interface MdSection {
  /** null = the opening, before the first H2 */
  heading: string | null;
  md: string;
}

export function splitSections(md: string): MdSection[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: MdSection[] = [{ heading: null, md: "" }];
  const buf: string[][] = [[]];
  for (const line of lines) {
    const h = line.match(/^##\s+(.+?)\s*#*$/);
    if (h && !line.startsWith("###")) {
      out.push({ heading: h[1].trim(), md: "" });
      buf.push([]);
    }
    buf[buf.length - 1].push(line);
  }
  out.forEach((s, i) => (s.md = buf[i].join("\n").trim()));
  return out.filter((s, i) => i > 0 || s.md.length > 0);
}

export function joinSections(sections: MdSection[]): string {
  return sections
    .map((s) => s.md.trim())
    .filter(Boolean)
    .join("\n\n");
}

/* ── FAQ ───────────────────────────────────────────────────────────── */

const FAQ_HEAD = /^##\s+.*\b(faq|faqs|frequently asked|questions)\b/i;

/** The FAQ section's question/answer pairs (### question, then its text). */
export function extractFaq(md: string): FaqItem[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const start = lines.findIndex((l) => FAQ_HEAD.test(l.trim()));
  if (start < 0) return [];
  const out: FaqItem[] = [];
  let cur: FaqItem | null = null;
  for (let i = start + 1; i < lines.length; i++) {
    const l = lines[i].trim();
    if (/^##\s/.test(l) && !/^###/.test(l)) break;
    const q = l.match(/^###\s+(.+)$/) ?? l.match(/^\*\*(.+\?)\*\*$/);
    if (q) {
      if (cur && cur.a) out.push(cur);
      cur = { q: q[1].replace(/\*\*/g, "").trim(), a: "" };
      continue;
    }
    if (cur && l) cur.a = `${cur.a} ${plainText(l)}`.trim();
  }
  if (cur && cur.a) out.push(cur);
  return out.slice(0, 10);
}

export function faqJsonLd(faq: FaqItem[]): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  /* "</" can't close the script tag early */
  return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/<\//g, "<\\/")}\n</script>`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/g, "");
}

/** The whole page as standalone HTML (title, article, FAQ schema). */
export function articleHtml(title: string, body: string, faq: FaqItem[], description = ""): string {
  return [
    `<h1>${escapeHtml(title)}</h1>`,
    description ? `<!-- meta description: ${escapeHtml(description)} -->` : "",
    mdToHtml(body),
    faq.length ? faqJsonLd(faq) : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
