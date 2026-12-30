import { stripInline } from "@/components/docs/Inline";
import type { Block, DocPage, DocSection, Guide } from "@/lib/docs/types";

/* Derived data for /docs and /guides: reading time, search index, sidebar.
   Everything is computed at build time from the content in lib/docs/pages
   and lib/guides, so it can never drift from what the page shows. */

export const SUPPORT_EMAIL = "hello@prominelle.com";

function blockText(b: Block): string {
  switch (b.t) {
    case "p":
      return b.text;
    case "list":
      return b.items.join(" ");
    case "steps":
      return b.items.map((s) => `${s.title} ${s.body}`).join(" ");
    case "callout":
      return `${b.title ?? ""} ${b.text}`;
    case "table":
      return [...b.head, ...b.rows.flat()].join(" ");
    case "cards":
      return b.items.map((c) => `${c.title} ${c.text} ${c.outcome ?? ""}`).join(" ");
    case "qa":
      return b.items.map((q) => `${q.q} ${q.a}`).join(" ");
    case "figure":
    case "image":
      return b.caption;
    case "h3":
      return b.text;
    case "stats":
      return b.items.map((x) => `${x.value} ${x.label}`).join(" ");
    case "bars":
      return `${b.title} ${b.items.map((x) => `${x.label} ${x.value}%`).join(" ")} ${b.caption}`;
    case "proscons":
      return [...b.pros, ...b.cons].join(" ");
    case "copy":
      return `${b.title} ${b.text}`;
    case "tool":
      return [b.name, b.bestFor, ...b.facts.flat(), ...b.body, ...b.pros, ...b.cons].join(" ");
    case "choose":
      return b.items.map((x) => `${x.name} ${x.points.join(" ")}`).join(" ");
    case "kv":
      return b.rows.map(([k, v]) => `${k} ${v}`).join(" ");
  }
}

export function sectionsText(sections: DocSection[]): string {
  return stripInline(sections.map((s) => `${s.title} ${s.blocks.map(blockText).join(" ")}`).join(" "));
}

/* ~220 words a minute, never less than 1 */
export function readingMinutes(sections: DocSection[], extra = ""): number {
  const words = `${extra} ${sectionsText(sections)}`.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export type SearchEntry = {
  kind: "Docs" | "Blog";
  title: string;
  href: string;
  /** group or category label */
  label: string;
  /** one line shown under the title */
  summary: string;
  /** section titles, searchable and shown as "jump to" hits */
  headings: { id: string; title: string }[];
  /** lowercased full text for matching */
  body: string;
};

export function docEntry(page: DocPage, groupLabel: string): SearchEntry {
  return {
    kind: "Docs",
    title: page.title,
    href: `/docs/${page.slug}`,
    label: groupLabel,
    summary: stripInline(page.lead),
    headings: page.sections.map((s) => ({ id: s.id, title: s.title })),
    body: `${page.title} ${page.lead} ${sectionsText(page.sections)}`.toLowerCase(),
  };
}

/** where a guide lives: /blog/… or, for head-to-heads, /compare/… */
export function guideHref(g: Guide): string {
  return `${g.base ?? "/blog"}/${g.slug}`;
}

export function guideEntry(g: Guide): SearchEntry {
  return {
    kind: "Blog",
    title: g.title,
    href: guideHref(g),
    label: g.category,
    summary: stripInline(g.excerpt),
    headings: g.sections.map((s) => ({ id: s.id, title: s.title })),
    body: `${g.title} ${g.excerpt} ${sectionsText(g.sections)}`.toLowerCase(),
  };
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
