/* A ChatGPT answer as ChatGPT laid it out: headings, product cards with
   their image, source chips ("Dupple +1"), tables, lists and site links.
   Built at scan time from the answer HTML Bright Data captures
   (lib/brightdata.ts), stored on the question, and drawn by AnswerBody.
   Plain data only — this file is shared by the server and the browser. */

export interface SourceChip {
  /** the cited site, e.g. "dupple.com" */
  domain: string;
  /** what the chip says, e.g. "Dupple" */
  name: string;
  /** "+1" on the chip: how many more sources sit behind it */
  more: number;
}

export interface AnswerImage {
  src: string;
  alt: string;
}

export type AnswerBlock =
  | { t: "h"; level: 1 | 2 | 3; text: string }
  | { t: "p"; text: string; chips?: SourceChip[] }
  /** a short label ChatGPT shows as a pill ("Best for mid-market teams") */
  | { t: "tag"; text: string }
  | { t: "list"; ordered: boolean; items: string[] }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "img"; src: string; alt: string }
  | { t: "link"; text: string; href: string }
  | { t: "chips"; chips: SourceChip[] }
  /** a product card: picture on the left, title, then its own blocks */
  | { t: "card"; img?: AnswerImage; title: string; blocks: AnswerBlock[] };

export interface AnswerLink {
  text: string;
  url: string;
}

/** A table header whose first cell names criteria rather than products:
    "Feature", "Criteria", "Factor"… or blank (the corner cell of a grid). */
export function isCriteriaHead(cell: string | undefined): boolean {
  const c = (cell ?? "").replace(/[*_:]/g, "").trim().toLowerCase();
  return (
    c === "" ||
    /^(features?|criteria|criterion|factors?|category|categories|aspects?|metrics?|areas?|attributes?|dimensions?|comparison|capabilit(y|ies)|what matters|need|use case|best for)$/.test(c)
  );
}

/* The answer as plain lines for the scorer and the brand reader, which
   read "N. Name — note" lines. Headings and card titles keep ChatGPT's own
   numbers ("1. Peec AI"); table rows are numbered in the order shown.
   Images and chips are left out: an image caption naming a brand is not
   the answer recommending it. */
export function blocksToText(blocks: AnswerBlock[]): string {
  const out: string[] = [];
  const walk = (list: AnswerBlock[]) => {
    for (const b of list) {
      switch (b.t) {
        case "h":
        case "p":
        case "tag":
          out.push(b.text);
          break;
        case "list":
          b.items.forEach((item, i) => out.push(b.ordered ? `${i + 1}. ${item}` : `• ${item}`));
          break;
        case "table":
          /* "Feature | Asana | Monday" compares brands across criteria: its
             first column is "Ease", "Price"… not a ranking. Its rows stay
             plain lines so no criterion is read as a ranked brand. */
          if (isCriteriaHead(b.head[0])) {
            if (b.head.length > 1) out.push(b.head.slice(1).filter(Boolean).join(" · "));
            for (const row of b.rows) out.push(row.filter(Boolean).join(" · "));
            break;
          }
          b.rows.forEach((row, i) => {
            const [name, ...rest] = row;
            const note = rest.filter(Boolean).join(" · ");
            out.push(`${i + 1}. ${name}${note ? ` — ${note}` : ""}`);
          });
          break;
        case "card":
          out.push(b.title);
          walk(b.blocks);
          break;
      }
    }
  };
  walk(blocks);
  return out.filter((l) => l.trim()).join("\n");
}

/** Every domain the answer points at: chips and links. Used to find real
    logos for the brands it names (peec.ai for "Peec AI"). */
export function blockDomains(blocks: AnswerBlock[] | undefined, links: AnswerLink[] | undefined): string[] {
  const out = new Set<string>();
  const host = (u: string) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  };
  for (const l of links ?? []) {
    const h = host(l.url);
    if (h) out.add(h);
  }
  const walk = (list: AnswerBlock[]) => {
    for (const b of list) {
      if (b.t === "chips" || (b.t === "p" && b.chips)) for (const c of b.chips ?? []) out.add(c.domain);
      if (b.t === "link") {
        const h = host(b.href);
        if (h) out.add(h);
      }
      if (b.t === "card") walk(b.blocks);
    }
  };
  walk(blocks ?? []);
  return [...out];
}
