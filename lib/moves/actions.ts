/* ── What the founder does with a move ────────────────────────────────
   open     write the draft the first time (agent), status → in_progress
   start    "I did it": freeze the bet, check the step, status → measuring
   recheck  run the step check again
   dismiss  "Not for us" with a reason (one tap); never comes back
   reopen   undo a dismiss
   ───────────────────────────────────────────────────────────────────── */

import { findClient } from "@/lib/clients";
import { writeDraft } from "./drafts";
import { makeBet } from "./receipt";
import { defaultFacts, getFacts, getMove, listBrandScans, saveFacts, updateMove } from "./store";
import type { Move } from "./types";
import { verifyMove } from "./verify";

async function brandOf(m: Move) {
  const client = await findClient(m.ownerId, m.domain).catch(() => null);
  const facts = (client ? await getFacts(m.ownerId, client.id).catch(() => null) : null) ?? defaultFacts(client);
  const brand = client?.brand?.brandName || client?.brandName || client?.displayName || m.domain;
  return { client, facts, brand };
}

export async function openMove(id: string, ownerId: string, rewrite = false): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  if (m.draft && !rewrite) return m;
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

export async function startMove(id: string, ownerId: string, liveUrlRaw?: unknown): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  const liveUrl = cleanUrl(liveUrlRaw);
  const optional = m.evidence.kind === "facts_page" || m.evidence.kind === "cited_not_named";
  if ((m.type === "answer_page" || m.type === "reviews") && !optional && !liveUrl) throw new MoveInputError("Paste the live link first, so we can check it.");
  const history = await listBrandScans(ownerId, m.domain);
  const bet = makeBet(m.type, m.evidence.targets.map((t) => ({ key: t.key, question: t.question })), history);
  const { client, facts, brand } = await brandOf(m);
  const started = await updateMove(id, ownerId, {
    status: "measuring",
    bet,
    live_url: liveUrl,
    started_at: bet.startedAt,
    verdict: null,
    result: null,
  });
  if (!started) return null;
  if (m.type === "hub" && client) await saveFacts(ownerId, client.id, { ...facts, hubClaimed: true }).catch(() => {});
  const check = await verifyMove(started, brand);
  return updateMove(id, ownerId, { check_result: check });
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
