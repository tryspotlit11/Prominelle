import { NextRequest, NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { getCurrentUser } from "@/lib/auth";
import { EngineUnavailableError } from "@/lib/scan-engine";
import { startScanJob, ScanBusyError } from "@/lib/scan-jobs";
import { liveEngineEnabled } from "@/lib/brightdata";
import { getEntitlements, assertCan } from "@/lib/entitlements";
import { BlockedHostError } from "@/lib/net-guard";
import { findClient } from "@/lib/clients";
import { cleanDomain } from "@/lib/derive";
import { getPlan } from "@/lib/plans";
import { parseSetup, type ScanFor } from "@/lib/scan-setup";
import { createAdminClient } from "@/lib/supabase/admin";

/* Starting a scan reads the brand (seconds) and asks Bright Data to begin;
   it never waits for ChatGPT. Answers are collected by /api/scan/status. */
export const maxDuration = 60;

/* The full scan runs for signed-in users only (founder decision, 28 Sep):
   the free report lives in an account, where it can be tracked and where
   plan limits apply. The cheap part — reading the site and proposing a
   setup (/api/scan/preview) — stays open, so a visitor sees what we found
   before being asked to sign up. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { domain } = body as { domain: string };
    /* from the confirm step; anything malformed is dropped and the scan
       derives the setup itself, exactly as before */
    const setup = parseSetup((body as { setup?: unknown }).setup);

    if (!domain || !domain.trim()) {
      return NextResponse.json(
        { error: "Website domain is required" },
        { status: 400 },
      );
    }

    if (!liveEngineEnabled()) {
      return NextResponse.json(
        { error: "Scanning is not configured." },
        { status: 503 },
      );
    }

    const currentUser = await getCurrentUser();
    if (!currentUser?.id) {
      return NextResponse.json(
        { error: "Create a free account to run your scan.", signIn: true },
        { status: 401 },
      );
    }

    /* the plan is read once and reused so the repeat-run count matches
       what the user actually pays for */
    const ent = await getEntitlements(currentUser.id);
    const gate = await assertCan(currentUser.id, "scan", ent);
    if (!gate.ok) {
      return NextResponse.json(
        {
          error: gate.reason,
          usage: ent.scans,
        },
        { status: 402 },
      );
    }

    /* A brand the account already tracks (even archived) is always a repeat
       scan; only a new brand counts against the plan's brand limit. */
    const known = await findClient(currentUser.id, cleanDomain(domain));
    if (!known) {
      const brandGate = await assertCan(currentUser.id, "add_client", ent);
      if (!brandGate.ok) {
        return NextResponse.json(
          {
            error: `Your ${getPlan(ent.planId).name} plan tracks ${ent.clients.limit} ${ent.clients.limit === 1 ? "brand" : "brands"}. Upgrade to scan another.`,
            usage: ent.clients,
          },
          { status: 402 },
        );
      }
    }

    if (setup) await rememberAccountType(currentUser, setup.scanFor);

    const job = await startScanJob({
      userId: currentUser.id,
      domain,
      setup,
    });

    return NextResponse.json({ job }, { status: 202 });
  } catch (err) {
    if (err instanceof BlockedHostError) {
      return NextResponse.json(
        { error: "That domain could not be reached." },
        { status: 400 },
      );
    }
    if (err instanceof ScanBusyError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    if (err instanceof EngineUnavailableError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("Scan error:", err);
    const message =
      err instanceof Error ? err.message : "Scan failed. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/* "A client's brand" on the confirm step marks the account as an agency —
   the app's agency mode keys off this. Kept in auth user_metadata so it
   needs no schema migration. Once an agency, always an agency: a later
   scan of the agency's own site doesn't flip it back. Best effort — a
   failure here must never block the scan. */
async function rememberAccountType(user: User, scanFor: ScanFor) {
  const current = user.user_metadata?.account_type as string | undefined;
  const next = scanFor === "client" ? "agency" : "brand";
  if (current === next || current === "agency") return;
  try {
    await createAdminClient().auth.admin.updateUserById(user.id, {
      user_metadata: { ...user.user_metadata, account_type: next },
    });
  } catch (err) {
    console.warn("[scan] could not save account type:", err);
  }
}
