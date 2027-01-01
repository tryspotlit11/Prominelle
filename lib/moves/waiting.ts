/* ── Waiting for you (31 Dec) ─────────────────────────────────────────
   Everything AI has finished and only the founder can approve, in one
   list: pages, emails, page edits, replies, fixes and follow-ups. Pure:
   reads the moves and pieces the page already loaded, writes nothing.
   A move that has a page of its own shows once, as the page. */

import type { ContentPiece } from "@/lib/content/types";
import { isPageEdit } from "./links";
import { awaitingListing, draftStale, isTalk, pitchedAt, type Move } from "./types";

export type WaitingKind = "page" | "email" | "edits" | "reply" | "fix";

export interface WaitingItem {
  id: string;
  kind: WaitingKind;
  /** working = AI is still on it, nothing to do yet */
  state: "review" | "working" | "stuck";
  title: string;
  detail: string;
  button: string;
  href: string;
  at: string;
}

/** What a page being written is doing now, by stage. */
export const WORKING_DETAIL: Record<string, string> = { researching: "Reading what AI cites…", outlining: "Planning the page…", writing: "Writing the page…" };

export const WAITING_LABEL: Record<WaitingKind, string> = { page: "Pages", email: "Emails", edits: "Page edits", reply: "Replies", fix: "Fixes" };

type Piece = Pick<ContentPiece, "id" | "title" | "prompt" | "stage" | "status" | "format" | "mode" | "settings" | "publishedUrl" | "updatedAt" | "promptKey">;

const DAY = 86_400_000;
/** One follow-up, offered from day 7 to day 21; after that we let it go. */
const FOLLOW_UP = [7, 21] as const;

const n = (count: number, one: string) => `${count} ${one}${count === 1 ? "" : "s"}`;

function fromPiece(p: Piece): WaitingItem | null {
  const base = { id: `piece:${p.id}`, kind: "page" as const, title: p.title || `Page for “${p.prompt}”`, href: `/app/content/${p.id}`, at: p.updatedAt };
  if (p.stage === "researching" || p.stage === "outlining" || p.stage === "writing") {
    return { ...base, state: "working", detail: WORKING_DETAIL[p.stage] ?? WORKING_DETAIL.writing, button: "Watch" };
  }
  if (p.stage === "failed") return { ...base, state: "stuck", detail: "It stopped before it was finished.", button: "Try again" };
  if (p.stage === "sources") return { ...base, state: "stuck", detail: "Pick the pages to learn from.", button: "Continue" };
  if (p.stage === "outline") return { ...base, state: "stuck", detail: "The outline is ready to check.", button: "Continue" };
  if (p.settings.verifiedLiveAt) return null;
  if (p.settings.live) return { ...base, state: "review", detail: "On your site, but our live check didn't pass yet.", button: "Check it" };
  if (p.status === "published") return { ...base, state: "review", detail: "Its public link still needs a check.", button: "Check link" };
  if (p.settings.sentTo) return { ...base, state: "review", detail: `Draft is in ${p.settings.sentTo.label.split(" · ")[0]}. Publish it, then add its link.`, button: "Finish" };
  return { ...base, state: "review", detail: p.format === "linkedin" ? "Article written. Read it, then post it." : p.mode === "optimize" ? "Improved page written. Read it, then update your page." : "Page written. Read it, then publish.", button: "Review" };
}

function fromMove(m: Move, now: number): WaitingItem | null {
  const base = { id: `move:${m.id}`, state: "review" as const, title: m.title, href: `/app/moves/${m.id}`, at: m.draft?.writtenAt ?? "" };

  if (awaitingListing(m)) {
    const sent = pitchedAt(m);
    const days = sent ? Math.floor((now - Date.parse(sent)) / DAY) : 0;
    if (days < FOLLOW_UP[0] || days > FOLLOW_UP[1]) return null;
    return { ...base, kind: "email", detail: `No reply in ${days} days. One short follow-up is ready.`, button: "Review follow-up", at: sent! };
  }

  if (m.status !== "new" && m.status !== "in_progress") return null;
  const d = m.draft;
  if (!d || m.outreach || draftStale(m)) return null;

  if (isTalk(m)) {
    return d.reply?.text ? { ...base, kind: "reply", detail: `Reply written for a thread on ${m.evidence.page?.domain ?? "the web"}.`, button: "Review reply", href: `/app/moves?tab=talk&thread=${m.id}` } : null;
  }
  if (isPageEdit(m)) {
    const edits = d.edits ?? [];
    if (!edits.length) return null;
    const ready = edits.filter((e) => e.kind === "rewrite").length;
    const facts = edits.filter((e) => e.kind === "needs_fact" && !e.answer).length;
    const parts = [ready ? `${n(ready, "edit")} ready` : "", facts ? `${n(facts, "fact")} only you know` : ""].filter(Boolean);
    return { ...base, kind: "edits", detail: `${parts.join(" · ") || "All edits checked"}.`, button: "Review edits" };
  }
  /* a page nobody wrote yet is a recommendation, not something waiting */
  if (m.type === "answer_page") return null;
  if (d.email) {
    const to = d.email.to ? `to ${d.email.to}` : `for ${m.evidence.page?.domain ?? "their team"}`;
    return { ...base, kind: "email", detail: `Email written ${to}.${d.warning ? " A rival owns this page." : ""}`, button: "Review email" };
  }
  if (d.workOrder || d.snippet) return { ...base, kind: "fix", detail: m.type === "reviews" ? "Profile text written." : "Fix written, ready to paste.", button: m.type === "reviews" ? "Review text" : "Review fix" };
  return null;
}

/** Best first inside each state; what is being written now sits on top. */
export function waitingItems(moves: Move[], pieces: Piece[], now = Date.now()): WaitingItem[] {
  const withPage = new Set(pieces.map((p) => p.settings.moveId).filter(Boolean));
  const score = new Map(moves.map((m) => [`move:${m.id}`, m.score]));
  /* until it has a title, a page goes by the recommendation it came from */
  const task = new Map(moves.map((m) => [m.id, m.title]));
  const pages = pieces.map((p) => fromPiece(p.title ? p : { ...p, title: task.get(p.settings.moveId ?? "") ?? null })).filter((x): x is WaitingItem => Boolean(x)).sort((a, b) => b.at.localeCompare(a.at));
  const rest = moves
    .filter((m) => !withPage.has(m.id))
    .map((m) => fromMove(m, now))
    .filter((x): x is WaitingItem => Boolean(x))
    .sort((a, b) => (score.get(b.id) ?? 0) - (score.get(a.id) ?? 0));
  const order = { working: 0, review: 1, stuck: 2 } as const;
  return [...pages, ...rest].sort((a, b) => order[a.state] - order[b.state]);
}

/** Only what the founder can act on now. */
export const waitingCount = (items: WaitingItem[]): number => items.filter((i) => i.state === "review").length;

/** Page already started for a move: where its button goes. */
export function startedPages(pieces: Piece[]): Record<string, { href: string; label: string }> {
  const out: Record<string, { href: string; label: string }> = {};
  for (const p of pieces) {
    const id = p.settings.moveId;
    if (!id || out[id]) continue;
    const item = fromPiece(p);
    out[id] = { href: `/app/content/${p.id}`, label: !item ? "Open page" : item.state === "working" ? "Writing…" : item.button };
  }
  return out;
}
