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

/** The same link as one request: "write it now, no form" (31 Dec). */
export function writeRequest(href: string): Record<string, unknown> | null {
  const [path, query = ""] = href.split("?");
  if (path !== "/app/content/new") return null;
  const q = new URLSearchParams(query);
  const promptKey = q.get("prompt");
  if (!promptKey) return null;
  const mode = q.get("mode") === "optimize" ? "optimize" : "write";
  /* improving a page needs its address: without one, the form asks */
  if (mode === "optimize" && !q.get("url")) return null;
  return {
    promptKey,
    mode,
    auto: true,
    once: true,
    ...(q.get("move") ? { moveId: q.get("move") } : {}),
    ...(q.get("format") ? { format: q.get("format") } : {}),
    ...(q.get("url") ? { sourceUrl: q.get("url") } : {}),
    ...(q.get("notes") ? { settings: { notes: q.get("notes") } } : {}),
  };
}

const VERB: Partial<Record<NonNullable<Move["evidence"]["kind"]>, string>> = {
  compare: "Write comparison",
  facts_page: "Write pricing page",
  identity: "Fix it",
  conversation: "Review reply",
};

/** What the button does, in words ("Start" said nothing). */
export function actionLabel(m: Move): string {
  if (m.draft?.edits?.length) return "Review edits";
  if (isPageEdit(m)) return "Improve page";
  const kind = m.evidence.kind && VERB[m.evidence.kind];
  if (kind) return kind;
  if (m.type === "answer_page") return "Write article";
  if (m.type === "cited_page") return m.draft?.email ? "Review email" : "Write email";
  if (m.type === "fix_fact") return "Fix the fact";
  if (m.type === "unblock") return "Let AI in";
  if (m.type === "reviews") return "Set up profile";
  if (m.type === "hub") return "Claim it";
  return "Open";
}

/** Answers to its questions that left you out: what this one is worth. */
export const missedAnswers = (m: Move): number => m.evidence.targets.reduce((s, t) => s + Math.max(0, t.runs - t.named), 0);
