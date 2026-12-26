import type { Move } from "./types";

/** Where a page to write opens: the New page screen, already filled in.
    Null for moves that aren't a page. */
export function contentHref(m: Move): string | null {
  const key = m.evidence.targets[0]?.key;
  if (!key || m.type !== "answer_page") return null;
  const q = new URLSearchParams({ prompt: key, move: m.id });
  const k = m.evidence.kind;
  if (k === "compare") q.set("format", "comparison");
  else if (k === "alternatives") q.set("format", "alternatives");
  else if (k === "facts_page") q.set("format", "facts");
  else if ((k === "cited_not_named" || k === "improve_page") && m.evidence.page) {
    q.set("mode", "optimize");
    q.set("url", m.evidence.page.url);
  } else if (m.evidence.format) q.set("format", m.evidence.format);
  if (m.evidence.rival) q.set("notes", k === "compare" ? `Compare us honestly with ${m.evidence.rival}: say where ${m.evidence.rival} wins.` : `Alternatives to ${m.evidence.rival}, with us as one honest option.`);
  return `/app/content/new?${q.toString()}`;
}

/** Improving a page you have: its draft is a list of edits, so it opens on
    its own screen, not on New page. */
export const isPageEdit = (m: Move) => m.evidence.kind === "cited_not_named" || m.evidence.kind === "improve_page";
