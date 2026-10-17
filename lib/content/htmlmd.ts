/* ── Editor HTML ⇄ stored markdown ──────────────────────────────────────
   The editor works in rich text (TipTap, HTML); the page is stored as
   markdown, which the AI reads and writes, every CMS accepts and versions
   diff cleanly. Browser-only (Turndown parses HTML with the DOM).
   ───────────────────────────────────────────────────────────────────── */

import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";
import { mdToHtml } from "./markdown";

let service: TurndownService | null = null;

function turndown(): TurndownService {
  if (service) return service;
  const t = new TurndownService({
    headingStyle: "atx",
    bulletListMarker: "-",
    codeBlockStyle: "fenced",
    emDelimiter: "*",
    strongDelimiter: "**",
  });
  t.use(gfm);
  /* the editor wraps table cells and list items in <p>; markdown wants
     them on one line */
  t.addRule("cellParagraph", {
    filter: (node) => node.nodeName === "P" && /^(TD|TH)$/.test(node.parentNode?.nodeName ?? ""),
    replacement: (content) => content.replace(/\n+/g, " ").trim(),
  });
  t.addRule("itemParagraph", {
    filter: (node) => node.nodeName === "P" && node.parentNode?.nodeName === "LI",
    replacement: (content, node) => (node.previousSibling ? `\n${content}` : content),
  });
  /* every table becomes a pipe table, first row as the header. gfm's own
     rule keeps a table as raw HTML unless its header row comes first, and
     the editor puts a <colgroup> there, so it never would. */
  t.addRule("pipeTable", {
    filter: "table",
    replacement: (_content, node) => {
      const rows = Array.from((node as HTMLTableElement).querySelectorAll("tr"));
      if (!rows.length) return "";
      const cells = (r: Element) => Array.from(r.children).filter((c) => c.nodeName === "TD" || c.nodeName === "TH");
      const cell = (c: Element) => turndown().turndown(c.innerHTML).replace(/\n+/g, " ").replace(/\|/g, "\\|").trim() || " ";
      const width = Math.max(...rows.map((r) => cells(r).length));
      const line = (r: Element) => {
        const row = cells(r).map(cell);
        while (row.length < width) row.push(" ");
        return `| ${row.join(" | ")} |`;
      };
      const lines = rows.map(line);
      lines.splice(1, 0, `| ${Array(width).fill("---").join(" | ")} |`);
      return `\n\n${lines.join("\n")}\n\n`;
    },
  });
  /* an image keeps its credit (title) */
  t.addRule("image", {
    filter: "img",
    replacement: (_content, node) => {
      const el = node as HTMLImageElement;
      const src = el.getAttribute("src") ?? "";
      if (!/^https:\/\//i.test(src)) return "";
      const alt = (el.getAttribute("alt") ?? "").replace(/[[\]]/g, "");
      const title = el.getAttribute("title");
      return `\n\n![${alt}](${src}${title ? ` "${title.replace(/"/g, "'")}"` : ""})\n\n`;
    },
  });
  service = t;
  return t;
}

export function htmlToMd(html: string): string {
  return turndown()
    .turndown(html)
    .replace(/^(\s*)[-*+]\s{2,}/gm, "$1- ")
    .replace(/^(\s*\d+\.)\s{2,}/gm, "$1 ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Stored markdown → editor HTML (images as plain blocks, not figures). */
export function mdToEditorHtml(md: string): string {
  return mdToHtml(md, true, false);
}
