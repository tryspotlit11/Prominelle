/* ── What the next scan asks ──────────────────────────────────────────
   One place that knows a brand's tracked questions (20 Dec):
     · the frozen set: prompt_set of the newest scan that saved one
     · plus the questions waiting for the next scan (clients.extra_prompts)
   The limit comes from the plan's question budget (lib/plans.ts, 23 Dec):
   one question in one country uses one, summed over every brand. The one
   question about the brand itself is extra and always stays.
   Stopping a question takes it out of both, so later scans skip it. Its
   old answers stay in every report, and tracking it again continues the
   same history (same slot).
   ───────────────────────────────────────────────────────────────────── */

import { listClients, saveExtraPrompts, type Client, type ExtraPrompt } from "@/lib/clients";
import { getEntitlements } from "@/lib/entitlements";
import { listBrandScans, listMoves } from "@/lib/moves/store";
import { matchesTarget } from "@/lib/moves/receipt";
import type { MoveTarget } from "@/lib/moves/types";
import { canAccess, getPlan } from "@/lib/plans";
import type { ScanQuestion } from "@/lib/prompts";
import { MAX_QUESTIONS_PER_BRAND } from "@/lib/scan-setup";
import { createAdminClient } from "@/lib/supabase/admin";

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export class TrackingError extends Error {}

export interface TrackedSet {
  /** Asked by the next scan, oldest first. */
  questions: { question: string; slot?: string; locked: boolean }[];
  /** Of those, the ones no scan has asked since they were added. */
  pending: ExtraPrompt[];
  used: number;
  limit: number;
}

async function frozenSet(client: Client): Promise<{ id: string; set: ScanQuestion[] } | null> {
  const { data, error } = await createAdminClient()
    .from("scans")
    .select("id, prompt_set")
    .eq("domain", client.domain)
    .eq("user_id", client.ownerId)
    .not("prompt_set", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  const set = data?.prompt_set as ScanQuestion[] | undefined;
  return data && Array.isArray(set) ? { id: data.id as string, set } : null;
}

const build = (client: Client, set: ScanQuestion[], limit = MAX_QUESTIONS_PER_BRAND): TrackedSet => {
  const have = new Set(set.map((q) => key(q.question)));
  const pending = client.extraPrompts.filter((p) => !have.has(key(p.question)));
  const questions = [
    ...set.map((q) => ({ question: q.question, slot: q.slot as string, locked: q.slot === "branded" })),
    ...pending.map((p) => ({ question: p.question, slot: p.slot, locked: false })),
  ];
  return { questions, pending, used: questions.filter((q) => !q.locked).length, limit };
};

/** Questions one brand uses from the budget: its questions × its countries. */
async function brandCost(client: Client): Promise<number> {
  const set = build(client, (await frozenSet(client))?.set ?? []);
  return set.used * (1 + client.extraCountries.length);
}

export interface QuestionBudget {
  /** null = no limit */
  budget: number | null;
  /** used by every active brand, countries counted */
  used: number;
}

/** The account's question budget and how much of it is used. */
export async function questionBudget(ownerId: string): Promise<QuestionBudget> {
  const plan = getPlan((await getEntitlements(ownerId)).planId);
  const brands = await listClients(ownerId);
  const costs = await Promise.all(brands.map((c) => brandCost(c).catch(() => 0)));
  return { budget: plan.questions, used: costs.reduce((a, b) => a + b, 0) };
}

/** How many questions this brand may track: what is left of the budget
    after the other brands, divided by this brand's countries. */
async function brandLimit(client: Client): Promise<number> {
  const plan = getPlan((await getEntitlements(client.ownerId)).planId);
  if (plan.questions === null) return MAX_QUESTIONS_PER_BRAND;
  const others = (await listClients(client.ownerId)).filter((c) => c.id !== client.id);
  const used = (await Promise.all(others.map((c) => brandCost(c).catch(() => 0)))).reduce((a, b) => a + b, 0);
  const perCountry = Math.floor((plan.questions - used) / (1 + client.extraCountries.length));
  return Math.max(0, Math.min(MAX_QUESTIONS_PER_BRAND, perCountry));
}

/** Fewer free questions than this and a new brand is not worth scanning. */
export const MIN_NEW_BRAND_QUESTIONS = 5;

/** How many questions a scan of this domain may ask per country: the budget
    minus what the account's older brands use. Oldest first, so after a
    downgrade the first brand keeps running instead of every brand blocking
    the others. null = no limit. */
export async function scanRoom(ownerId: string, domain: string): Promise<number | null> {
  const plan = getPlan((await getEntitlements(ownerId)).planId);
  if (plan.questions === null) return null;
  let left = plan.questions;
  for (const c of await listClients(ownerId)) {
    const places = 1 + c.extraCountries.length;
    if (c.domain === domain) return Math.max(0, Math.floor(left / places));
    left -= Math.min(left, await brandCost(c));
  }
  return Math.max(0, left);
}

export async function trackedSet(client: Client): Promise<TrackedSet> {
  const [frozen, limit] = await Promise.all([frozenSet(client), brandLimit(client).catch(() => MAX_QUESTIONS_PER_BRAND)]);
  return build(client, frozen?.set ?? [], limit);
}

/** The targets the next scan won't ask. */
export function notAsked<T extends MoveTarget>(targets: T[], tracked: TrackedSet): T[] {
  return targets.filter((t) => !tracked.questions.some((q) => matchesTarget(q, t)));
}

/** Track these questions from the next scan on. What doesn't fit comes back in `full`. */
export async function trackQuestions(
  client: Client,
  wanted: { question: string; topic?: string }[],
): Promise<{ added: ExtraPrompt[]; full: string[]; tracked: TrackedSet }> {
  const [frozen, limit] = await Promise.all([frozenSet(client), brandLimit(client)]);
  const set = frozen?.set ?? [];
  const before = build(client, set, limit);
  const have = new Set(before.questions.map((q) => key(q.question)));
  const fresh = [...new Map(wanted.map((w) => [key(w.question), w])).entries()].filter(([k]) => k && !have.has(k)).map(([, w]) => w);
  if (fresh.length === 0) return { added: [], full: [], tracked: before };

  const room = Math.max(0, before.limit - before.used);
  const take = fresh.slice(0, room);
  const full = fresh.slice(room).map((w) => w.question);
  if (take.length === 0) return { added: [], full, tracked: before };

  /* asked before and stopped: keep its slot, so its history continues */
  const old = new Map<string, string>();
  for (const s of await listBrandScans(client.ownerId, client.domain)) for (const q of s.questions) if (q.slot && !old.has(key(q.question))) old.set(key(q.question), q.slot);
  const at = new Date().toISOString();
  const added = take.map((w) => {
    const slot = old.get(key(w.question));
    return { question: w.question.slice(0, 200), topic: w.topic ?? "Your questions", addedAt: at, ...(slot ? { slot } : {}) };
  });
  const next = [...before.pending, ...added];
  await saveExtraPrompts(client, next);
  return { added, full, tracked: build({ ...client, extraPrompts: next }, set, limit) };
}

/** Stop asking a question from the next scan on. Its old answers stay. */
export async function untrackQuestion(client: Client, question: string): Promise<TrackedSet> {
  const frozen = await frozenSet(client);
  const set = frozen?.set ?? [];
  const now = build(client, set);
  const hit = now.questions.find((q) => key(q.question) === key(question));
  if (!hit) return now;
  if (hit.locked) throw new TrackingError("This question checks if ChatGPT knows your brand, so it always stays.");
  const moves = await listMoves(client.ownerId, client.domain);
  if (moves.some((m) => m.status === "measuring" && (m.bet?.targets ?? m.evidence.targets).some((t) => matchesTarget(hit, t)))) {
    throw new TrackingError("A live move is being measured with this question. Stop it after the verdict.");
  }
  if (now.used <= 1) throw new TrackingError("Keep at least one question.");

  const rest = set.filter((q) => key(q.question) !== key(question));
  if (frozen && rest.length !== set.length) {
    const { error } = await createAdminClient().from("scans").update({ prompt_set: rest }).eq("id", frozen.id).eq("user_id", client.ownerId);
    if (error) throw new Error(error.message);
  }
  const pending = now.pending.filter((p) => key(p.question) !== key(question));
  await saveExtraPrompts(client, pending);
  return build({ ...client, extraPrompts: pending }, rest);
}

/** For the screens: can this move or page get a result? (TrackingNote) */
export interface TrackingState {
  clientId: string;
  domain: string;
  /** Weekly checks run for this brand. */
  on: boolean;
  /** The plan includes them. */
  canTrack: boolean;
  /** Questions the next scan won't ask. */
  missing: string[];
  topic?: string;
  used: number;
  limit: number;
}

export async function trackingState(client: Client, targets: MoveTarget[] = [], topic?: string): Promise<TrackingState> {
  const [tracked, ent] = await Promise.all([trackedSet(client), getEntitlements(client.ownerId)]);
  const canTrack = canAccess(ent.planId, "tracking");
  return {
    clientId: client.id,
    domain: client.domain,
    on: canTrack && client.trackingEnabled,
    canTrack,
    missing: notAsked(targets, tracked).map((t) => t.question),
    ...(topic ? { topic } : {}),
    used: tracked.used,
    limit: tracked.limit,
  };
}
