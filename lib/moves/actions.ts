/* ── What the founder does with a move ────────────────────────────────
   open     write the draft the first time (agent), status → in_progress
   start    "I did it": freeze the bet, check the step, status → measuring
   recheck  run the step check again
   dismiss  "Not for us" with a reason (one tap); never comes back
   reopen   undo a dismiss
   ───────────────────────────────────────────────────────────────────── */

import { findClient } from "@/lib/clients";
import { PublicationError, verifyPublishedArticle } from "@/lib/content/publication";
import { outreachPage } from "./contact";
import { resolveOutreachContact, writeDraft } from "./drafts";
import { makeBet } from "./receipt";
import { defaultFacts, getFacts, getMove, listBrandScans, saveFacts, updateMove } from "./store";
import { needsContactLookup, type Move } from "./types";
import { verifyMove } from "./verify";

async function brandOf(m: Move) {
  const client = await findClient(m.ownerId, m.domain).catch(() => null);
  const facts = (client ? await getFacts(m.ownerId, client.id).catch(() => null) : null) ?? defaultFacts(client);
  const brand = client?.brand?.brandName || client?.brandName || client?.displayName || m.domain;
  return { client, facts, brand };
}

export async function openMove(id: string, ownerId: string, action: "open" | "rewrite" | "find_email" = "open"): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  if (m.outreach || !["new", "in_progress"].includes(m.status)) return m;
  const source = outreachPage(m);
  if (m.draft && action !== "rewrite") {
    const email = m.draft.email;
    if (source && email && (action === "find_email" || needsContactLookup(email))) {
      return updateMove(id, ownerId, { draft: { ...m.draft, ...await resolveOutreachContact(source, email) } });
    }
    return m;
  }
  const { facts, brand } = await brandOf(m);
  const draft = await writeDraft(m, brand, m.domain, facts);
  return updateMove(id, ownerId, { draft, ...(m.status === "new" ? { status: "in_progress" as const } : {}) });
}

/** Autopilot: write the drafts of this week's picks and quick wins ahead
    of time, so a move opens ready. Status is left alone (the founder still
    decides); at most `max` drafts per brand per run. */
export async function prewriteDrafts(moves: Move[], max = 6): Promise<number> {
  const todo = moves.filter((m) => !m.draft && (m.status === "new" || m.status === "in_progress")).slice(0, max);
  if (todo.length === 0) return 0;
  const { facts, brand } = await brandOf(todo[0]);
  let n = 0;
  for (const m of todo) {
    try {
      await updateMove(m.id, m.ownerId, { draft: await writeDraft(m, brand, m.domain, facts) });
      n += 1;
    } catch (err) {
      console.error(`[moves] prewrite ${m.id}:`, err);
    }
  }
  return n;
}

function cleanUrl(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  try {
    const u = new URL(raw.trim().startsWith("http") ? raw.trim() : `https://${raw.trim()}`);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export class MoveInputError extends Error {}

export async function startMove(
  id: string,
  ownerId: string,
  liveUrlRaw?: unknown,
  verifiedArticle?: Awaited<ReturnType<typeof verifyPublishedArticle>>,
): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  let liveUrl = verifiedArticle?.url ?? cleanUrl(liveUrlRaw);
  if (m.status === "measuring" || m.status === "done") {
    if (liveUrl && m.liveUrl !== liveUrl) throw new MoveInputError("This move is already tracking a different page.");
    return m;
  }
  if (m.status === "dismissed") throw new MoveInputError("Bring this move back before starting tracking.");
  const optional = m.evidence.kind === "facts_page" || m.evidence.kind === "cited_not_named";
  if ((m.type === "answer_page" || m.type === "reviews") && !optional && !liveUrl) throw new MoveInputError("Paste the live link first, so we can check it.");
  const { client, facts, brand } = await brandOf(m);
  let article = verifiedArticle;
  if (m.type === "answer_page" && liveUrl && !article) {
    try {
      article = await verifyPublishedArticle(liveUrl, m.domain);
      liveUrl = article.url;
    } catch (err) {
      if (err instanceof PublicationError) throw new MoveInputError(err.message);
      throw err;
    }
  }
  const check = article && !optional
    ? { ok: true, state: "verified" as const, label: "Verified live: your page is up and readable.", checkedAt: article.checkedAt }
    : await verifyMove({ ...m, liveUrl }, brand);
  if (m.type === "answer_page" && !check.ok) throw new MoveInputError(check.label);
  const history = await listBrandScans(ownerId, m.domain);
  const bet = makeBet(m.type, m.evidence.targets.map((t) => ({ key: t.key, question: t.question })), history);
  const started = await updateMove(id, ownerId, {
    status: "measuring",
    bet,
    live_url: liveUrl,
    started_at: bet.startedAt,
    verdict: null,
    result: null,
    check_result: check,
  }, m.status);
  if (!started) {
    const current = await getMove(id, ownerId);
    if (current && (current.status === "measuring" || current.status === "done") && current.liveUrl === liveUrl) return current;
    throw new MoveInputError("This move changed. Refresh and try again.");
  }
  if (m.type === "hub" && client) await saveFacts(ownerId, client.id, { ...facts, hubClaimed: true }).catch(() => {});
  return started;
}

export async function recheckMove(id: string, ownerId: string): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  const { brand } = await brandOf(m);
  return updateMove(id, ownerId, { check_result: await verifyMove(m, brand) });
}

export async function dismissMove(id: string, ownerId: string, reason: unknown): Promise<Move | null> {
  const r = typeof reason === "string" && reason.trim() ? reason.trim().slice(0, 80) : "Not relevant";
  return updateMove(id, ownerId, { status: "dismissed", dismiss_reason: r });
}

export async function reopenMove(id: string, ownerId: string): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  return updateMove(id, ownerId, { status: m.draft ? "in_progress" : "new", dismiss_reason: null });
}
