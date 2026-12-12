import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { findClient } from "@/lib/clients";
import { runFactsCheck } from "@/lib/moves/facts-check";
import { loadBrandContext, syncMoves } from "@/lib/moves/sync";

/* Facts check on demand: is ChatGPT right about your price, plans, free
   plan and features? Reads your site and the tracked answers, plus two
   fresh questions in the real ChatGPT app, then turns every wrong claim
   into a "Fix what AI gets wrong" move.
   POST { domain } → { check } */

export const maxDuration = 300;

const recent = new Map<string, number>();

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { domain?: unknown } | null;
  const client = typeof body?.domain === "string" ? await findClient(user.id, body.domain) : null;
  if (!client) return NextResponse.json({ error: "Brand not found" }, { status: 404 });

  /* one live check per brand every 10 minutes (each asks ChatGPT twice) */
  const k = `${user.id}|${client.domain}`;
  if (Date.now() - (recent.get(k) ?? 0) < 10 * 60_000) return NextResponse.json({ error: "A check ran a few minutes ago. Try again in 10 minutes." }, { status: 429 });
  recent.set(k, Date.now());

  try {
    const ctx = await loadBrandContext(user.id, client);
    if (!ctx) return NextResponse.json({ error: "Run a scan first: the check reads your ChatGPT answers." }, { status: 400 });
    const check = await runFactsCheck(user.id, client, ctx.model, ctx.facts, { live: true });
    /* new wrong facts become moves right away */
    await syncMoves(user.id, client, { ...ctx, facts: { ...ctx.facts, check } }).catch((err) => console.error("[facts-check] sync:", err));
    return NextResponse.json({ check });
  } catch (err) {
    console.error("[facts-check]", err);
    recent.delete(k);
    return NextResponse.json({ error: "The check didn't finish. Try again." }, { status: 500 });
  }
}
