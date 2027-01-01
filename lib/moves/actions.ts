/* ── What the founder does with a move ────────────────────────────────
   open     write the draft the first time (agent), status → in_progress
   start    "I did it": freeze the bet, check the step, status → measuring
   recheck  run the step check again
   dismiss  "Not for us" with a reason (one tap); never comes back
   reopen   undo a dismiss
   ───────────────────────────────────────────────────────────────────── */

import { findClient, type Client } from "@/lib/clients";
import { PublicationError, verifyPublishedArticle } from "@/lib/content/publication";
import { outreachPage } from "./contact";
import { resolveOutreachContact, writeDraft } from "./drafts";
import { agentReply, type ChatTurn } from "./agent";
import { editsWorkOrder } from "./improve";
import { readSample, startSample } from "./sample";
import { makeBet } from "./receipt";
import { defaultFacts, getFacts, getMove, listBrandScans, saveFacts, updateMove, type MovePatch } from "./store";
import { WINDOW_DAYS, awaitingListing, isTalk, draftStale, needsContactLookup, pitchedAt, type Move, type MoveCheck } from "./types";
import { verifyMove } from "./verify";
import { trackQuestions } from "@/lib/tracking";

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
  const { facts, brand } = await brandOf(m);
  if (m.draft && action !== "rewrite" && !draftStale(m, facts)) {
    const email = m.draft.email;
    if (source && email && (action === "find_email" || needsContactLookup(email))) {
      return updateMove(id, ownerId, { draft: { ...m.draft, ...await resolveOutreachContact(source, email) } });
    }
    return m;
  }
  const draft = await writeDraft(m, brand, m.domain, facts);
  /* opening a move only writes its draft: "In progress" is the founder's
     choice (Accept), not a side effect of looking (self-use fix, 18 Dec) */
  return updateMove(id, ownerId, { draft: keepChat(draft, m) });
}

/** A new draft never loses the conversation the founder had about the move. */
function keepChat(draft: NonNullable<Move["draft"]>, m: Move): NonNullable<Move["draft"]> {
  return m.draft?.chat?.length ? { ...draft, chat: m.draft.chat } : draft;
}

/** A thread reply: save the founder's own wording, or write it again from
    the post they pasted. */
export async function replyMove(id: string, ownerId: string, input: { text?: unknown; post?: unknown }): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  if (!isTalk(m) || !["new", "in_progress"].includes(m.status)) throw new MoveInputError("This reply can't be changed any more.");
  const post = typeof input.post === "string" ? input.post.trim().slice(0, 4000) : m.draft?.reply?.post;
  if (typeof input.text === "string") {
    const text = input.text.trim().slice(0, 3000);
    if (!text) throw new MoveInputError("Write the reply first.");
    const base = m.draft ?? { writtenBy: "ai" as const, writtenAt: new Date().toISOString() };
    return updateMove(id, ownerId, { draft: { ...base, reply: { text, ...(post ? { post } : {}), edited: true } } });
  }
  const { facts, brand } = await brandOf(m);
  const draft = await writeDraft({ ...m, draft: { ...(m.draft ?? { writtenBy: "ai", writtenAt: "" }), reply: { text: "", ...(post ? { post } : {}) } } }, brand, m.domain, facts);
  return updateMove(id, ownerId, { draft: keepChat(draft, m) });
}

/** Accept: put the move on your to-do list (Otterly's suggestion → to-do). */
export async function acceptMove(id: string, ownerId: string): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  if (m.status !== "new") return m;
  return updateMove(id, ownerId, { status: "in_progress" }, "new");
}

/** Accept, reject or answer one suggested page edit (blue / orange cards).
    An answer is saved to the brand's facts once, so later drafts know it. */
export async function editMove(
  id: string,
  ownerId: string,
  input: { editId?: unknown; accepted?: unknown; answer?: unknown; all?: unknown },
): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  if (!m.draft?.edits?.length || !["new", "in_progress"].includes(m.status)) throw new MoveInputError("This move has no page edits to change.");
  const answer = typeof input.answer === "string" ? input.answer.trim().slice(0, 400) : null;
  let asked: { ask: string; answer: string } | null = null;
  const edits = m.draft.edits.map((e) => {
    if (input.all === true) return e.kind === "rewrite" ? { ...e, accepted: true } : e;
    if (e.id !== input.editId) return e;
    const next = { ...e };
    if (typeof input.accepted === "boolean") next.accepted = input.accepted;
    if (answer !== null && e.kind === "needs_fact") {
      next.answer = answer || undefined;
      next.accepted = Boolean(answer);
      if (answer && e.ask) asked = { ask: e.ask, answer };
    }
    return next;
  });
  if (input.all !== true && !edits.some((e) => e.id === input.editId)) throw new MoveInputError("That edit isn't on this move anymore. Refresh the page.");
  const chosen = edits.filter((e) => e.accepted);
  const url = m.evidence.page?.url ?? `https://${m.domain}/`;
  const workOrder = editsWorkOrder(url, chosen.length ? chosen : edits) || m.draft.workOrder;
  const saved = await updateMove(id, ownerId, { draft: { ...m.draft, edits, workOrder }, ...(m.status === "new" ? { status: "in_progress" as const } : {}) });
  const fact = asked as { ask: string; answer: string } | null;
  if (fact) {
    const { client, facts } = await brandOf(m);
    if (client) {
      const line = `${fact.ask.replace(/\s+/g, " ")} ${fact.answer.replace(/\s+/g, " ")}`;
      const notes = [facts.notes ?? "", line].filter(Boolean).join("\n").slice(-1500);
      await saveFacts(ownerId, client.id, { ...facts, notes }).catch(() => {});
    }
  }
  return saved;
}

/** Autopilot: write the drafts of this week's picks and quick wins ahead
    of time, so a move opens ready. Status is left alone (the founder still
    decides); at most `max` drafts per brand per run. */
export async function prewriteDrafts(moves: Move[], max = 6): Promise<number> {
  if (moves.length === 0) return 0;
  const { facts, brand } = await brandOf(moves[0]);
  const todo = moves.filter((m) => (!m.draft || draftStale(m, facts)) && (m.status === "new" || m.status === "in_progress")).slice(0, max);
  let n = 0;
  for (const m of todo) {
    try {
      await updateMove(m.id, m.ownerId, { draft: keepChat(await writeDraft(m, brand, m.domain, facts), m) });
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

/** A live move's questions must be in the next scans, or it can never get
    a verdict. Never blocks going live: with all 25 used, the receipt says
    so and asks to make room (TrackingNote). */
export async function trackTargets(m: Move, client: Client | null): Promise<void> {
  if (!client) return;
  const topic = m.evidence.kind === "wrong_fact" ? "Your brand" : undefined;
  await trackQuestions(client, m.evidence.targets.map((t) => ({ question: t.question, topic }))).catch((err) => console.error(`[moves] track ${m.id}:`, err));
}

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
  const optional = m.evidence.kind === "facts_page" || m.evidence.kind === "cited_not_named" || m.evidence.kind === "improve_page";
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
  /* a pitch: nothing to measure until their page lists you (applyCheck) */
  if (m.type === "cited_page" && !check.ok) {
    const pitched = await updateMove(id, ownerId, { status: "measuring", bet: null, started_at: null, verdict: null, result: null, check_result: { ...check, pitchedAt: new Date().toISOString() } }, m.status);
    if (!pitched) throw new MoveInputError("This move changed. Refresh and try again.");
    await trackTargets(pitched, client);
    return pitched;
  }
  const bet = await betFor(m);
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
  await trackTargets(started, client);
  return started;
}

/** The frozen bet: this move's questions and how often you're named today. */
export async function betFor(m: Move) {
  return makeBet(m.type, m.evidence.targets.map((t) => ({ key: t.key, question: t.question })), await listBrandScans(m.ownerId, m.domain), Date.now(), m.evidence.ais);
}

/** One look at the step, and what it means for a pitch: their page lists
    you → the bet freezes and the window starts; `WINDOW_DAYS` without a
    listing → the move ends as not listed, never as a loss. */
export async function applyCheck(m: Move, brand: string): Promise<Move | null> {
  const seen = await verifyMove(m, brand);
  const pitched = pitchedAt(m);
  const check: MoveCheck = {
    ...seen,
    ...(m.check?.samples ? { samples: m.check.samples } : {}),
    ...(m.check?.sampleJob ? { sampleJob: m.check.sampleJob } : {}),
    ...(m.check?.pitchedAt ? { pitchedAt: m.check.pitchedAt } : {}),
  };
  let patch: MovePatch = { check_result: check };
  if (awaitingListing(m)) {
    if (seen.ok) {
      const bet = await betFor(m);
      patch = { ...patch, bet, started_at: bet.startedAt };
    } else if (pitched && Date.now() - Date.parse(pitched) > WINDOW_DAYS.cited_page * 86_400_000) {
      patch = { ...patch, status: "done", verdict: "couldnt_measure", measured_at: new Date().toISOString() };
    }
  }
  return updateMove(m.id, m.ownerId, patch, m.status);
}

/** "They listed us", for a page that blocks our check. */
export async function listedMove(id: string, ownerId: string): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m || !awaitingListing(m)) return m;
  const { brand } = await brandOf(m);
  const now = await applyCheck(m, brand);
  if (!now || !awaitingListing(now)) return now;
  if (now.check?.state !== "live") throw new MoveInputError(now.check?.label ?? "Their page doesn't list you yet.");
  const bet = await betFor(now);
  return updateMove(id, ownerId, { bet, started_at: bet.startedAt, check_result: { ...now.check, label: "You told us the page lists you. It blocks our own check." } }, "measuring");
}

export async function recheckMove(id: string, ownerId: string): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  const { brand } = await brandOf(m);
  return (await applyCheck(m, brand)) ?? getMove(id, ownerId);
}

/** "Do it with AI": one turn of the move's scoped helper. */
export async function chatMove(id: string, ownerId: string, text: unknown): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  const msg = typeof text === "string" ? text.trim().slice(0, 3000) : "";
  if (!msg) throw new MoveInputError("Write a message first.");
  if (m.status === "dismissed" || m.status === "expired") throw new MoveInputError("Bring this move back first.");
  const { facts, brand } = await brandOf(m);
  const now = new Date().toISOString();
  const history: ChatTurn[] = [...(m.draft?.chat ?? []), { role: "user", text: msg, at: now }];
  let reply: string;
  try {
    reply = await agentReply(m, brand, facts, history);
  } catch (err) {
    console.error("[moves/chat]", err);
    throw new MoveInputError("The AI didn't answer this time. Try again in a minute.");
  }
  if (!reply) throw new MoveInputError("The AI didn't answer this time. Try again in a minute.");
  const chat = [...history, { role: "assistant" as const, text: reply, at: new Date().toISOString() }].slice(-20);
  const fresh = (await getMove(id, ownerId)) ?? m;
  return updateMove(id, ownerId, { draft: { ...(fresh.draft ?? { writtenBy: "ai" as const, writtenAt: now }), chat } });
}

/** Clear the helper's conversation. */
export async function clearChat(id: string, ownerId: string): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m || !m.draft) return m;
  return updateMove(id, ownerId, { draft: { ...m.draft, chat: [] } });
}

/** "Ask ChatGPT now": each target question 3 times (once a day per move). */
export async function askNowMove(id: string, ownerId: string): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m) return null;
  if (m.status !== "measuring" && m.status !== "done") throw new MoveInputError("Mark the move live first; then you can ask ChatGPT any day.");
  if (m.check?.sampleJob) return m;
  const last = m.check?.samples?.[0]?.at;
  if (last && Date.now() - Date.parse(last) < 20 * 3_600_000) throw new MoveInputError("Asked already today. ChatGPT is asked again tomorrow, or by the next scan.");
  let job: Awaited<ReturnType<typeof startSample>>;
  try {
    job = await startSample(m);
  } catch (err) {
    console.error("[moves/ask-now]", err);
    throw new MoveInputError("Couldn't reach ChatGPT right now. Try again later.");
  }
  const base = m.check ?? { ok: false, label: "Not checked yet", checkedAt: new Date().toISOString() };
  return updateMove(id, ownerId, { check_result: { ...base, sampleJob: job } });
}

/** One look at a running "Ask now": saves the result once every answer is back. */
export async function pollAskNowMove(id: string, ownerId: string): Promise<Move | null> {
  const m = await getMove(id, ownerId);
  if (!m || !m.check?.sampleJob) return m;
  const { brand } = await brandOf(m);
  const samples = await readSample(m, brand, m.check.sampleJob);
  if (!samples) return m;
  const { sampleJob: _done, ...base } = m.check;
  void _done;
  return updateMove(id, ownerId, { check_result: samples.some((x) => x.runs > 0) ? { ...base, samples } : base });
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
