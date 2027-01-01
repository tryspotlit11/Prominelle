/* ── What a page is about, and what it may claim (31 Dec) ─────────────
   Found on our own first one-click page: "Peec alternatives" came out as a
   general best-of list; it said every price was read from each vendor's own
   page (another blog's sentence); and its table left our brand out. The
   prompt asks for the right thing; these checks make sure. Pure and browser-safe
   (no lookbehind: the editor scores with this too, and older Safari lacks it). */

import type { ContentFormat, Fact, Outline, PageSubject, Research } from "./types";

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** Whole words, so "Peec" is not found in "speech". */
export const mentions = (text: string, name: string) => Boolean(norm(name)) && ` ${norm(text)} `.includes(` ${norm(name)} `);

/* ── The subject ── */

export const subjectPhrase = (s: PageSubject, brand: string) => (s.kind === "compare" ? `${brand} vs ${s.rival}` : `${s.rival} alternatives`);

export function onSubject(title: string, s: PageSubject, brand: string): boolean {
  return mentions(title, s.rival) && (s.kind === "compare" ? mentions(title, brand) : /altern/i.test(title));
}

/** A plan whose title wandered off gets the subject's own title. */
export function keepSubject(o: Outline, s: PageSubject | undefined, brand: string, slugify: (t: string) => string, year = new Date().getFullYear()): Outline {
  if (!s || onSubject(o.title, s, brand)) return o;
  const title = s.kind === "compare" ? `${brand} vs ${s.rival}: an honest comparison (${year})` : `Best ${s.rival} alternatives in ${year}`;
  return { ...o, title, slug: slugify(title.replace(/\b20\d{2}\b/g, "")) };
}

/** "Us vs X" is about two tools: what the best-of question brought in (other
    tools, budget searches) would pull the page away from them. */
export function focusSubject<T extends Research | null>(r: T): T {
  if (!r || r.subject?.kind !== "compare") return r;
  const { rival } = r.subject;
  const pair = (name: string) => mentions(name, rival) || mentions(name, r.brand.name);
  return { ...r, searches: r.searches.filter(pair), topics: [], entities: r.entities?.filter(pair), rivals: [rival], rivalsNamed: r.rivalsNamed.filter((x) => pair(x.name)), official: r.official?.filter((o) => pair(o.name)), latestAnswer: "" };
}

/* ── Claims about how the page was made ── */

const DID = "(?:read|checked|verified|tested|pulled|collected|gathered|taken|sourced|confirmed|reviewed|double-checked)";
const METHOD = [
  new RegExp(`\\b(?:prices?|pricing|plans?|tools?|figures?|numbers?|costs?|rates?|features?|vendors?|details?|claims?|data)\\b[^.!?|]{0,60}\\b(?:was|were|is|are|been)\\s+(?:\\w+ly\\s+)?${DID}\\b`, "i"),
  new RegExp(`\\b(?:we|our team|I)\\s+(?:have\\s+|also\\s+|\\w+ly\\s+)?(?:read|checked|verified|tested|pulled|collected|gathered|sourced|confirmed|reviewed|ran|tried)\\b`, "i"),
  /\b(?:checked|(?:was|were|been)\s+read|comes?|taken|verified|pulled|gathered|confirmed)\b[^.!?|]{0,60}\b(?:vendor|compan|provider|tool|brand)(?:y|ies)?s?['’]?s?\s+(?:own|official|public)\b/i,
  /\b(?:checked|verified|read)\s+(?:in|on|as of)\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\b/i,
];
/** "Every price was read from the vendor's page": true for the site that wrote it, false for ours. */
export const claimsMethod = (s: string): boolean => METHOD.some((re) => re.test(s));

/** Takes such sentences out of a finished page. Headings, tables and FAQ questions stay. */
export function dropMethodClaims(md: string, format: ContentFormat): string {
  /* the founder's own review or article may say what they did */
  if (format === "review" || format === "linkedin") return md;
  return md
    .split("\n")
    .map((line) => {
      if (/^\s*(?:#|\|)/.test(line) || !claimsMethod(line)) return line;
      const mark = /^\s*(?:[-*+]|\d+[.)])\s+/.exec(line)?.[0] ?? "";
      const left = line.slice(mark.length).replace(/([.!?][)*"”]*)\s+(?=[\p{Lu}*[“"])/gu, "$1\n").split("\n").filter((x) => !claimsMethod(x));
      return left.length ? mark + left.join(" ") : "";
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

/* ── Facts from other sites ── */

const PRICE = /[$€£]\s?\d/;
/** Drops borrowed method claims, and someone else's price for a tool whose
    own page we read. "Us vs X" also skips facts about neither of the two. */
export function usableFacts(facts: Fact[], official: { name: string }[] = [], subject?: PageSubject, brand = ""): Fact[] {
  return facts.filter(
    (f) =>
      !claimsMethod(f.text) &&
      !(PRICE.test(f.text) && official.some((o) => mentions(f.text, o.name))) &&
      (subject?.kind !== "compare" || mentions(f.text, subject.rival) || mentions(f.text, brand)),
  );
}

/* ── The brand in the comparison table ── */

const cellsOf = (row: string) => row.trim().replace(/^\|/, "").replace(/\|$/, "").replace(/\\\|/g, "/").split("|").map((c) => c.trim());

/** The first table that lists options but not the brand; null when it is there or there is no such table. */
export function tableWithoutBrand(md: string, brand: string): { header: string[]; rows: string[][]; end: number } | null {
  const lines = md.split("\n");
  for (let i = 0; i + 2 < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i]) || !/^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) continue;
    let end = i + 2;
    while (end < lines.length && /^\s*\|/.test(lines[end])) end++;
    const table = lines.slice(i, end).join("\n");
    if (mentions(table, brand)) return null;
    const rows = lines.slice(i + 2, end).map(cellsOf);
    if (rows.length >= 2) return { header: cellsOf(lines[i]), rows, end };
    i = end;
  }
  return null;
}

/** Adds the brand's row last (never ranks itself first). A price it can't back up becomes a dash. */
export function addBrandRow(md: string, table: { header: string[]; end: number }, cells: string[], brand: string, support: string): string {
  if (cells.length !== table.header.length) return md;
  const amounts = (x: string) => (x.match(/[$€£]\s?\d(?:[\d,.]*\d)?/g) ?? []).map((a) => a.replace(/\s/g, ""));
  const known = new Set(amounts(support));
  const clean = cells.map((c, i) => {
    const t = c.replace(/\s*\n\s*/g, " ").replace(/\|/g, "/").trim();
    if (i === 0) return `**${brand}** (our product)`;
    return !t || amounts(t).some((a) => !known.has(a)) ? "—" : t;
  });
  const lines = md.split("\n");
  lines.splice(table.end, 0, `| ${clean.join(" | ")} |`);
  return lines.join("\n");
}
