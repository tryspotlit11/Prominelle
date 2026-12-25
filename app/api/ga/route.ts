import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { findClient } from "@/lib/clients";
import { listGaProperties, saveGaProperty } from "@/lib/ga";

/* PUT { domain, property } → which GA4 property is this brand's website. */
export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { domain?: unknown; property?: unknown } | null;
  const client = typeof body?.domain === "string" ? await findClient(user.id, body.domain) : null;
  if (!client) return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  try {
    const pick = (await listGaProperties(user.id)).find((p) => p.property === body?.property);
    if (!pick) return NextResponse.json({ error: "Your Google account can't read that property." }, { status: 400 });
    await saveGaProperty(user.id, client, pick);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/ga]", err);
    return NextResponse.json({ error: "Couldn't save. Try again." }, { status: 500 });
  }
}
