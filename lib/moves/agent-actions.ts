/* ── What Ask AI may start (31 Dec) ───────────────────────────────────
   The AI can only suggest one of these, as its last line. The server
   checks it against the brand's own data and writes the card itself, so
   the words on the button never come from the model. Nothing runs until
   the founder presses Yes, and nothing here sends, publishes or posts. */

import type { ReportModel } from "@/lib/report-metrics";
import { contentHref, isPageEdit, writeRequest } from "./links";
import { isTalk, type Move } from "./types";

export interface AgentAction {
  kind: "write" | "rewrite" | "todo" | "facts";
  title: string;
  /** what happens on Yes, one line */
  note: string;
  button: string;
  /** the one request a Yes makes */
  request: { url: string; body: Record<string, unknown> };
  /** where to look after; {id} = the new page */
  done: { label: string; href: string };
}

const LINE = /\n*[ \t]*(?:\*\*)?Action:?(?:\*\*)?:?[ \t]*`?(write|rewrite|todo|facts)`?(?:[ \t]+`?([^\n`]{1,300}?)`?)?[ \t]*\.?[ \t]*(?=\n|$)/i;

export function takeAction(reply: string, data: { moves: Move[]; model: ReportModel; domain: string; startedMoves: Set<string> }): { text: string; action: AgentAction | null } {
  const hit = LINE.exec(reply);
  if (!hit) return { text: reply, action: null };
  const text = (reply.slice(0, hit.index) + reply.slice(hit.index + hit[0].length)).trim();
  return { text, action: resolve(hit[1].toLowerCase(), (hit[2] ?? "").trim(), data) };
}

/** "Done, added!" when nothing ran: the one lie this chat must never tell. */
const CLAIMS = [
  /^\W*(?:done|added|started|all set|ho ?ga?ya)\b/i,
  /\bI(?:'ve|’ve| have)(?: just| now)? (?:added|started|written|published|sent|rewritten|updated|checked)\b/i,
  /\b(?:has|have) been (?:added|started|published|sent|rewritten|updated)\b/i,
  /\b(?:add|shuru|start|publish|send|update|shamil) (?:ho ?ga?ya|ho ?chuka|kar ?di?ya|kar ?di|ho ?ga?yi)\b/i,
  /\b(?:daal|dal|bhej|likh) ?di?ya\b/i,
];
export const claimsDone = (text: string): boolean => CLAIMS.some((re) => re.test(text));

function resolve(kind: string, ref: string, { moves, model, domain, startedMoves }: Parameters<typeof takeAction>[1]): AgentAction | null {
  if (kind === "facts") {
    return {
      kind: "facts",
      title: "Check what ChatGPT says about you",
      note: "Reads your site and asks ChatGPT. About 2 minutes.",
      button: "Yes, check it",
      request: { url: "/api/moves/facts/check", body: { domain } },
      done: { label: "See the check", href: "/app/moves?tab=facts" },
    };
  }
  const id = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.exec(ref)?.[0]?.toLowerCase();
  const move = id ? moves.find((m) => m.id === id && (m.status === "new" || m.status === "in_progress")) : undefined;
  const PAGE_NOTE = "AI writes the whole page, about 3 minutes. You read it before it goes out. Uses 1 page from your plan.";

  if (kind === "write") {
    const written = { label: "Watch it being written", href: "/app/content/{id}" };
    if (move) {
      if (startedMoves.has(move.id) || (isPageEdit(move) && move.draft?.edits?.length)) return null;
      const href = contentHref(move);
      const body = href && writeRequest(href);
      return body ? { kind: "write", title: move.title, note: PAGE_NOTE, button: "Yes, write it", request: { url: "/api/content", body }, done: written } : null;
    }
    if (id) return null;
    const key = decode(ref);
    const prompt = model.prompts.find((p) => p.key === key);
    const body = prompt && writeRequest(`/app/content/new?prompt=${encodeURIComponent(prompt.key)}`);
    return body ? { kind: "write", title: `Write a page for “${prompt.question}”`, note: PAGE_NOTE, button: "Yes, write it", request: { url: "/api/content", body }, done: written } : null;
  }
  if (!move) return null;
  const href = isTalk(move) ? `/app/moves?tab=talk&thread=${move.id}` : `/app/moves/${move.id}`;
  if (kind === "todo") {
    if (move.status !== "new") return null;
    return { kind: "todo", title: move.title, note: "Adds it to your to-do.", button: "Yes, add it", request: { url: `/api/moves/${move.id}`, body: { action: "accept" } }, done: { label: "Open it", href } };
  }
  if (move.outreach || isTalk(move)) return null;
  return { kind: "rewrite", title: move.title, note: "Replaces the current draft with a new one. Your chat about it is kept.", button: "Yes, write it again", request: { url: `/api/moves/${move.id}`, body: { action: "rewrite" } }, done: { label: "Read the new draft", href } };
}

function decode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}
