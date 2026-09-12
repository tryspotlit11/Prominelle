import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, setPendingScanCookie } from "@/lib/auth";
import { executeScan } from "@/lib/scan-engine";
import { getEntitlements, assertCan } from "@/lib/entitlements";
import { BlockedHostError } from "@/lib/net-guard";

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { domain } = body as { domain: string };

    if (!domain || !domain.trim()) {
      return NextResponse.json(
        { error: "Website domain is required" },
        { status: 400 },
      );
    }

    if (!process.env.TAVILY_API_KEY) {
      return NextResponse.json(
        { error: "TAVILY_API_KEY not configured." },
        { status: 503 },
      );
    }

    const currentUser = await getCurrentUser();

    /* Anonymous scans stay unmetered — that is the funnel top. Signed-in
       users are metered, and the plan is read once and reused so the
       repeat-run count matches what they actually pay for. */
    let planId: "free" | "pro" | "team" = "free";

    if (currentUser?.id) {
      const ent = await getEntitlements(currentUser.id);
      planId = ent.planId;

      const gate = await assertCan(currentUser.id, "scan", ent);
      if (!gate.ok) {
        return NextResponse.json(
          {
            error: gate.reason,
            upgradeUrl: gate.upgradeUrl,
            usage: ent.scans,
          },
          { status: 402 },
        );
      }
    }

    const { id, scanData } = await executeScan({
      domain,
      userId: currentUser?.id ?? null,
      planId,
    });

    await setPendingScanCookie(id);

    return NextResponse.json({ id, ...scanData });
  } catch (err) {
    if (err instanceof BlockedHostError) {
      return NextResponse.json(
        { error: "That domain could not be reached." },
        { status: 400 },
      );
    }
    console.error("Scan error:", err);
    const message =
      err instanceof Error ? err.message : "Scan failed. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
