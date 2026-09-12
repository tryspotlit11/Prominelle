import { NextRequest, NextResponse } from "next/server";
import {
  getRescanCandidates,
  recordRescanRun,
  RESCAN_BATCH_SIZE,
} from "@/lib/rescan";
import { executeScan } from "@/lib/scan-engine";
import { sendDiffEmail } from "@/lib/email";

export const maxDuration = 300;

/** Vercel Cron issues GET; POST kept for manual triggering. */
async function handle(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const candidates = await getRescanCandidates(RESCAN_BATCH_SIZE);

  const results: {
    domain: string;
    status: string;
    scanId?: string;
    error?: string;
  }[] = [];

  for (const c of candidates) {
    try {
      const { id, scanData } = await executeScan({
        domain: c.domain,
        userId: c.userId,
        planId: c.planId,
        clientId: c.clientId,
      });

      const scoreDelta = scanData.delta?.scoreDelta ?? null;
      let status: "scanned" | "scanned_emailed" = "scanned";

      if (scanData.delta && process.env.RESEND_API_KEY) {
        await sendDiffEmail(
          c.email,
          scanData.brandName,
          scanData.domain,
          scanData.score,
          scanData.delta,
          id,
        );
        status = "scanned_emailed";
      }

      await recordRescanRun({
        clientId: c.clientId,
        userId: c.userId,
        scanId: id,
        status,
        scoreDelta,
      });

      results.push({ domain: c.domain, status, scanId: id });
    } catch (err) {
      const message = err instanceof Error ? err.message : "unknown";
      console.error(`[cron/rescan] failed for ${c.domain}:`, err);

      await recordRescanRun({
        clientId: c.clientId,
        userId: c.userId,
        status: "error",
        error: message,
      });

      results.push({ domain: c.domain, status: "error", error: message });
    }
  }

  return NextResponse.json({
    processed: results.length,
    batchSize: RESCAN_BATCH_SIZE,
    results,
  });
}

export async function GET(req: NextRequest) {
  return handle(req);
}

export async function POST(req: NextRequest) {
  return handle(req);
}
