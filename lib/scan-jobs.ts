import { createAdminClient } from "@/lib/supabase/admin";
import { cleanDomain } from "@/lib/derive";
import {
  prepareScan,
  finishScan,
  EngineUnavailableError,
  type ScanContext,
  type CollectedAnswer,
  type ViewAnswers,
} from "@/lib/scan-engine";
import { scanRoom } from "@/lib/tracking";
import { triggerAnswer, readAnswerSnapshot, ENGINES, type Engine, type EngineAnswer } from "@/lib/brightdata";
import { findClient } from "@/lib/clients";
import { getPlanId } from "@/lib/entitlements";
import { getPlan } from "@/lib/plans";
import { recordRescanRun } from "@/lib/rescan";
import { sendDiffEmail } from "@/lib/email";
import type { ScanSetup } from "@/lib/scan-setup";

/* Background scans (table scan_jobs, migration 020).

   A ChatGPT answer from Bright Data takes 40 s to 8 min (measured 10–11
   Oct). So a scan never waits inside one request:
   · startScanJob reads the brand, fixes the questions, starts one Bright
     Data snapshot per question and returns at once;
   · advanceScanJob looks at the open snapshots once (no waiting), saves
     what has landed, and when every answer is in — or the wait runs out —
     scores and saves the scan exactly as before (finishScan).
   The scan page calls advance every few seconds; the daily cron advances
   any job whose page was closed. */

/** The longest a scan waits for ChatGPT before it is scored without the
    missing answers. */
const MAX_WAIT_MS = 12 * 60_000;
/** Once 80% of answers are in, the rest get this long. Google AI Mode
    is the slowest of the three AIs (several minutes, measured 21 Dec). */
const STRAGGLER_GRACE_MS = 3 * 60_000;
/** A job stuck in "finishing" this long (its request died) may be retried. */
const FINISH_LEASE_MS = 5 * 60_000;

interface JobItem {
  snapshotId: string | null;
  /** which AI and country; absent on jobs from before 21 Dec = ChatGPT,
      main country, question i */
  engine?: Engine;
  country?: string;
  /** index into context.promptSet */
  q?: number;
  state: "running" | "ready" | "failed";
  answer?: EngineAnswer | null;
  /** ms from job start to the answer settling */
  at?: number;
  error?: string;
}

interface JobContext extends ScanContext {
  /** rescans email the owner when the score moved */
  notifyEmail?: string | null;
}

interface JobRow {
  id: string;
  user_id: string;
  client_id: string | null;
  domain: string;
  kind: "scan" | "rescan";
  status: "running" | "finishing" | "done" | "failed";
  context: JobContext;
  items: JobItem[];
  scan_id: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobSummary {
  id: string;
  status: "running" | "done" | "failed";
  domain: string;
  brandName: string;
  /** questions ChatGPT has answered so far */
  answered: number;
  total: number;
  scanId: string | null;
  error: string | null;
  /** true only on the call that saved the scan */
  finishedNow: boolean;
}

/** The user already has a scan running for another brand. */
export class ScanBusyError extends Error {}

function summarize(job: JobRow, finishedNow = false): JobSummary {
  const items = job.items ?? [];
  return {
    id: job.id,
    status: job.status === "done" ? "done" : job.status === "failed" ? "failed" : "running",
    domain: job.domain,
    brandName: job.context?.brand?.brandName ?? job.domain,
    answered: items.filter((i) => i.state === "ready" && i.answer).length,
    total: items.length,
    scanId: job.scan_id,
    error: job.error,
    finishedNow,
  };
}

/** Every question in the plan is used by the account's other brands. */
export class QuestionLimitError extends Error {}

const openSince = () => new Date(Date.now() - MAX_WAIT_MS - FINISH_LEASE_MS * 2).toISOString();

/** Start a scan. A second start for the same brand while one is running
    returns that job (a reload or a double click never pays twice). */
export async function startScanJob(opts: {
  userId: string;
  domain: string;
  setup?: ScanSetup | null;
  clientId?: string | null;
  kind?: "scan" | "rescan";
  notifyEmail?: string | null;
}): Promise<JobSummary> {
  const db = createAdminClient();
  const kind = opts.kind ?? "scan";
  const host = cleanDomain(opts.domain);

  const { data: open } = await db
    .from("scan_jobs")
    .select("*")
    .eq("user_id", opts.userId)
    .eq("kind", kind)
    .in("status", ["running", "finishing"])
    .gte("created_at", openSince())
    .order("created_at", { ascending: false });
  const sameBrand = (open as JobRow[] | null)?.find((j) => j.domain === host);
  if (sameBrand) return summarize(sameBrand);
  /* one brand at a time per person: parallel starts would also slip past
     the monthly scan count, which only counts finished scans */
  if (kind === "scan" && open && open.length > 0) {
    throw new ScanBusyError("A scan is already running. It finishes in a few minutes — then start the next one.");
  }

  const ctx = await prepareScan({ domain: host, setup: opts.setup, userId: opts.userId });

  /* never ask more than the plan's question budget; the question about the
     brand itself is extra and always stays */
  const room = await scanRoom(opts.userId, ctx.host);
  if (room !== null) {
    if (room < 1) throw new QuestionLimitError("All the questions in your plan are in use. Stop some in Prompts, then scan this brand.");
    let kept = 0;
    ctx.promptSet = ctx.promptSet.filter((q) => q.type === "brand" || ++kept <= room);
  }

  /* Every plan asks all three AIs in the brand's main country, and in each
     extra country the brand tracks (the question budget is checked when a
     country is added: /api/clients/countries). */
  const main = ctx.promptSet.find((q) => q.country)?.country ?? "global";
  const [planId, client] = await Promise.all([
    getPlanId(opts.userId).catch(() => "free" as const),
    findClient(opts.userId, ctx.host).catch(() => null),
  ]);
  /* the free scan is one country; paid plans use the brand's saved ones */
  const extraRoom = getPlan(planId).id === "free" ? 0 : 5;
  const extraCountries = (client?.extraCountries ?? []).filter((c) => c !== main).slice(0, extraRoom);
  ctx.views = [
    ...ENGINES.filter((e) => e !== "chatgpt").map((engine) => ({ engine, country: main })),
    ...extraCountries.flatMap((country) => ENGINES.map((engine) => ({ engine, country }))),
  ];

  const plannedRuns: { engine: Engine; country: string | undefined; q: number }[] = [
    ...ctx.promptSet.map((q, i) => ({ engine: "chatgpt" as Engine, country: q.country, q: i })),
    ...ctx.views.flatMap((v) => ctx.promptSet.map((_, i) => ({ engine: v.engine, country: v.country, q: i }))),
  ];
  const items: JobItem[] = await Promise.all(
    plannedRuns.map(async (r): Promise<JobItem> => {
      const q = ctx.promptSet[r.q];
      const base = { engine: r.engine, country: r.country ?? "global", q: r.q };
      try {
        const snapshotId = await triggerAnswer(r.engine, { prompt: q.question, country: r.country, language: q.language });
        return { ...base, snapshotId, state: "running" };
      } catch (err) {
        return { ...base, snapshotId: null, state: "failed", error: err instanceof Error ? err.message : "trigger failed" };
      }
    }),
  );
  /* ChatGPT in the main country is the scan: without any of it, stop */
  if (items.slice(0, ctx.promptSet.length).every((i) => i.state === "failed")) {
    console.error("[scan-jobs] no question could be started:", items[0]?.error);
    throw new EngineUnavailableError("Couldn't reach ChatGPT right now. Nothing was saved — please try again in a few minutes.");
  }

  const context: JobContext = { ...ctx, notifyEmail: opts.notifyEmail ?? null };
  const { data, error } = await db
    .from("scan_jobs")
    .insert({
      user_id: opts.userId,
      client_id: opts.clientId ?? null,
      domain: ctx.host,
      kind,
      context,
      items,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(`Could not save the scan job: ${error?.message ?? "no row"}`);
  return summarize(data as JobRow);
}

/** Look at a job once: collect landed answers, and finish it when it is
    ready. Returns null when the job doesn't exist or isn't `userId`'s. */
export async function advanceScanJob(id: string, userId?: string): Promise<JobSummary | null> {
  const db = createAdminClient();
  const { data, error } = await db.from("scan_jobs").select("*").eq("id", id).maybeSingle();
  /* a failed read is not a missing job: throwing makes the scan page retry,
     where null would tell it the scan was lost (seen live 11 Oct) */
  if (error) throw new Error(`Could not read scan job: ${error.message}`);
  const job = data as JobRow | null;
  if (!job || (userId && job.user_id !== userId)) return null;
  if (job.status === "done" || job.status === "failed") return summarize(job);

  const started = Date.parse(job.created_at);
  const age = Date.now() - started;
  const items = job.items ?? [];

  if (job.status === "running") {
    let changed = false;
    await Promise.all(
      items.map(async (it, i) => {
        if (it.state !== "running" || !it.snapshotId) return;
        const s = await readAnswerSnapshot(it.engine ?? "chatgpt", it.snapshotId);
        if (s.state === "running") return;
        changed = true;
        items[i] =
          s.state === "ready"
            ? { ...it, state: "ready", answer: s.answer, at: Date.now() - started }
            : { ...it, state: "failed", error: s.error, at: Date.now() - started };
      }),
    );
    if (changed) {
      await db.from("scan_jobs").update({ items, updated_at: new Date().toISOString() }).eq("id", id).eq("status", "running");
      job.items = items;
    }
  }

  const settled = items.filter((i) => i.state !== "running");
  const eightyAt = settled.length >= Math.ceil(items.length * 0.8)
    ? settled.map((i) => i.at ?? 0).sort((a, b) => a - b)[Math.ceil(items.length * 0.8) - 1]
    : null;
  const ready =
    settled.length === items.length ||
    age > MAX_WAIT_MS ||
    (eightyAt !== null && age > eightyAt + STRAGGLER_GRACE_MS);
  const leaseExpired = job.status === "finishing" && Date.now() - Date.parse(job.updated_at) > FINISH_LEASE_MS;
  if (!ready || (job.status === "finishing" && !leaseExpired)) return summarize(job);

  return finishJob(job, leaseExpired);
}

/* Exactly one request scores and saves a job: it must flip the row to
   "finishing" first, and a request that loses that race just reports
   progress. */
async function finishJob(job: JobRow, retaking: boolean): Promise<JobSummary> {
  const db = createAdminClient();
  const now = new Date().toISOString();
  let claim = db.from("scan_jobs").update({ status: "finishing", updated_at: now }).eq("id", job.id);
  claim = retaking ? claim.eq("status", "finishing").eq("updated_at", job.updated_at) : claim.eq("status", "running");
  const { data: claimed } = await claim.select("*").maybeSingle();
  if (!claimed) return summarize(job);
  const row = claimed as JobRow;

  const n = row.context.promptSet.length;
  const toAnswer = (it: JobItem): CollectedAnswer | null =>
    it.state === "ready" && it.answer ? { answer: it.answer, latencyMs: it.at ?? 0 } : null;
  /* the first n items are ChatGPT in the main country, question by question */
  const answers: (CollectedAnswer | null)[] = row.items.slice(0, n).map(toAnswer);
  const extra: ViewAnswers[] = (row.context.views ?? []).map((v) => {
    const out: (CollectedAnswer | null)[] = Array.from({ length: n }, () => null);
    for (const it of row.items.slice(n)) {
      if (it.engine === v.engine && it.country === v.country && typeof it.q === "number") out[it.q] = toAnswer(it);
    }
    return { engine: v.engine, country: v.country, answers: out };
  });

  try {
    const { id: scanId, scanData } = await finishScan(
      row.context,
      answers,
      { userId: row.user_id, clientId: row.client_id },
      extra,
    );
    const { data: done } = await db
      .from("scan_jobs")
      .update({ status: "done", scan_id: scanId, updated_at: new Date().toISOString() })
      .eq("id", row.id)
      .select("*")
      .single();

    if (row.kind === "rescan" && row.client_id) {
      let status: "scanned" | "scanned_emailed" = "scanned";
      if (scanData.delta && row.context.notifyEmail && process.env.RESEND_API_KEY) {
        await sendDiffEmail(row.context.notifyEmail, scanData.brandName, scanData.domain, scanData.score, scanData.delta, scanId)
          .then(() => { status = "scanned_emailed"; })
          .catch((err) => console.warn("[scan-jobs] diff email failed:", err));
      }
      await recordRescanRun({
        clientId: row.client_id,
        userId: row.user_id,
        scanId,
        status,
        scoreDelta: scanData.delta?.scoreDelta ?? null,
      });
    }
    return summarize((done as JobRow) ?? { ...row, status: "done", scan_id: scanId }, true);
  } catch (err) {
    const message =
      err instanceof EngineUnavailableError
        ? err.message
        : "The scan couldn't be saved. Please try again.";
    console.error(`[scan-jobs] finishing ${row.id} failed:`, err);
    await db
      .from("scan_jobs")
      .update({ status: "failed", error: message, updated_at: new Date().toISOString() })
      .eq("id", row.id);
    if (row.kind === "rescan" && row.client_id) {
      await recordRescanRun({ clientId: row.client_id, userId: row.user_id, status: "error", error: message });
    }
    return summarize({ ...row, status: "failed", error: message });
  }
}

/** The user's newest unfinished scan, if any (lets a reloaded page or the
    dashboard pick it back up). */
export async function openScanJob(userId: string): Promise<JobSummary | null> {
  const db = createAdminClient();
  const { data } = await db
    .from("scan_jobs")
    .select("*")
    .eq("user_id", userId)
    .eq("kind", "scan")
    .in("status", ["running", "finishing"])
    .gte("created_at", openSince())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ? summarize(data as JobRow) : null;
}

/** Every unfinished job, oldest first: the cron advances these so a scan
    whose page was closed still finishes. */
export async function listOpenJobIds(limit = 25): Promise<string[]> {
  const db = createAdminClient();
  const { data } = await db
    .from("scan_jobs")
    .select("id")
    .in("status", ["running", "finishing"])
    .order("created_at", { ascending: true })
    .limit(limit);
  return (data ?? []).map((r: { id: string }) => r.id);
}

/** Clients with a rescan already under way (the cron skips them). */
export async function clientsWithOpenRescan(): Promise<Set<string>> {
  const db = createAdminClient();
  const { data } = await db
    .from("scan_jobs")
    .select("client_id")
    .eq("kind", "rescan")
    .in("status", ["running", "finishing"]);
  return new Set((data ?? []).map((r: { client_id: string | null }) => r.client_id).filter((x): x is string => Boolean(x)));
}
