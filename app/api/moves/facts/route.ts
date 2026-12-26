import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { findClient } from "@/lib/clients";
import { addHubLog, getFacts, saveFacts } from "@/lib/moves/store";
import type { BrandFacts } from "@/lib/moves/types";

/* Brand facts (every draft uses them) and the weekly Business Hub log.
   PUT  { domain, facts }              → { facts }
   POST { domain, mentions, clicks }   → { ok }   (Business Hub numbers) */

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function cleanUrl(v: unknown): string {
  const raw = str(v, 300);
  if (!raw) return "";
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { domain?: unknown; facts?: Partial<Record<keyof BrandFacts, unknown>> } | null;
  const client = typeof body?.domain === "string" ? await findClient(user.id, body.domain) : null;
  if (!client || !body?.facts) return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  const f = body.facts;
  const prev = await getFacts(user.id, client.id).catch(() => null);
  const facts: BrandFacts = {
    what: str(f.what, 240),
    who: str(f.who, 160),
    price: str(f.price, 80),
    differentiators: (Array.isArray(f.differentiators) ? f.differentiators : []).map((d) => str(d, 120)).filter(Boolean).slice(0, 3),
    proof: str(f.proof, 240),
    sender: str(f.sender, 60),
    hubClaimed: typeof f.hubClaimed === "boolean" ? f.hubClaimed : (prev?.hubClaimed ?? false),
    confirmed: true,
    plans: str(f.plans, 600),
    freePlan: str(f.freePlan, 160),
    integrations: str(f.integrations, 300),
    security: str(f.security, 160),
    pricingUrl: cleanUrl(f.pricingUrl),
    notes: typeof f.notes === "string" ? str(f.notes, 1500) : (prev?.notes ?? ""),
    /* the Facts check is written by the server only */
    check: prev?.check ?? null,
    checkJob: prev?.checkJob ?? null,
    alertScan: prev?.alertScan ?? null,
    ga: prev?.ga ?? null,
  };
  try {
    await saveFacts(user.id, client.id, facts);
    return NextResponse.json({ facts });
  } catch {
    return NextResponse.json({ error: "Could not save. Try again." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { domain?: unknown; mentions?: unknown; clicks?: unknown } | null;
  const client = typeof body?.domain === "string" ? await findClient(user.id, body.domain) : null;
  if (!client) return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  const mentions = Number(body?.mentions);
  const clicks = Number(body?.clicks);
  if (!Number.isInteger(mentions) || !Number.isInteger(clicks) || mentions < 0 || clicks < 0 || mentions > 1e7 || clicks > 1e7) {
    return NextResponse.json({ error: "Enter whole numbers for mentions and clicks." }, { status: 400 });
  }
  try {
    await addHubLog(user.id, client.domain, mentions, clicks);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not save. Try again." }, { status: 500 });
  }
}
