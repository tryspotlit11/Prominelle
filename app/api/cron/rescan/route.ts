import { NextRequest, NextResponse } from "next/server";
import {
  getRescanCandidates,
  recordRescanRun,
  RESCAN_BATCH_SIZE,
} from "@/lib/rescan";
import { liveEngineEnabled } from "@/lib/brightdata";
import {
  advanceScanJob,
  clientsWithOpenRescan,
  listOpenJobIds,
  startScanJob,
} from "@/lib/scan-jobs";
import { createAdminClient } from "@/lib/supabase/admin";
import { advanceMoves } from "@/lib/moves/advance";

export const maxDuration = 300;

/* Twice each morning (06:00 and 06:40, vercel.json), passes that never
   wait on an AI. The 06:40 run finishes the rescans 06:00 started, so a
   daily brand shows today's answers the same morning:
   1. Advance every unfinished scan job — yesterday's rescans, and any scan
      whose page was closed before it finished — so it gets scored and
      saved (rescans email the owner then).
   2. Start today's rescans as background jobs. Their answers arrive over
      the next minutes; tomorrow's pass 1 finishes them.
   Vercel Cron issues GET; POST kept for manual triggering. */
async function handle(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!liveEngineEnabled()) {
    return NextResponse.json({ error: "Scanning is not configured." }, { status: 503 });
  }

  /* ── 1 · finish open jobs ─────────────────────────────────── */
  const openIds = await listOpenJobIds();
  const advanced = await Promise.allSettled(openIds.map((id) => advanceScanJob(id)));
  const finished = advanced.filter(
    (r) => r.status === "fulfilled" && r.value && r.value.status !== "running",
  ).length;

  /* ── 2 · start due rescans ────────────────────────────────── */
  const busy = await clientsWithOpenRescan();
  const candidates = (await getRescanCandidates(RESCAN_BATCH_SIZE)).filter((c) => !busy.has(c.clientId));
  const db = createAdminClient();

  const started = await Promise.all(
    candidates.map(async (c) => {
      try {
        const job = await startScanJob({
          userId: c.userId,
          domain: c.domain,
          clientId: c.clientId,
          kind: "rescan",
          notifyEmail: c.email,
        });
        /* stamp now so tomorrow's run doesn't pick it again while its
           answers are still arriving; finishing stamps it once more */
        await db.from("clients").update({ last_rescan_at: new Date().toISOString() }).eq("id", c.clientId);
        return { domain: c.domain, status: "started", jobId: job.id };
      } catch (err) {
        const message = err instanceof Error ? err.message : "unknown";
        console.error(`[cron/rescan] could not start ${c.domain}:`, err);
        await recordRescanRun({ clientId: c.clientId, userId: c.userId, status: "error", error: message });
        return { domain: c.domain, status: "error", error: message };
      }
    }),
  );

  /* ── 3 · moves: new moves, step checks, receipts, Monday email ── */
  let moves: Awaited<ReturnType<typeof advanceMoves>> | { error: string };
  try {
    moves = await advanceMoves();
  } catch (err) {
    console.error("[cron/rescan] moves pass failed:", err);
    moves = { error: err instanceof Error ? err.message : "unknown" };
  }

  return NextResponse.json({
    openJobs: openIds.length,
    finished,
    started,
    batchSize: RESCAN_BATCH_SIZE,
    moves,
  });
}

export async function GET(req: NextRequest) {
  return handle(req);
}

export async function POST(req: NextRequest) {
  return handle(req);
}
