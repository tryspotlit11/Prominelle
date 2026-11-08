import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createShare, revokeShare, sharePath } from "@/lib/share";
import { siteOrigin } from "@/lib/site-url";

/* Share links for one scan (lib/share.ts). Owner only: the scan id comes
   from the body, and lib/share.ts checks it belongs to the caller.
   POST   { scanId } → { url }   create, or return the link that exists
   DELETE { scanId } → { ok }    turn the link off */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function readScanId(req: NextRequest): Promise<string | null> {
  const body = (await req.json().catch(() => null)) as { scanId?: unknown } | null;
  const id = typeof body?.scanId === "string" ? body.scanId : "";
  return UUID_RE.test(id) ? id : null;
}

/* The link the owner copies: the real site in production, this server in dev. */
function origin(req: NextRequest): string {
  return process.env.NODE_ENV === "production" ? siteOrigin() : req.nextUrl.origin;
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const scanId = await readScanId(req);
  if (!scanId) return NextResponse.json({ error: "Missing scan" }, { status: 400 });
  try {
    const token = await createShare(user.id, scanId);
    if (!token) return NextResponse.json({ error: "Scan not found" }, { status: 404 });
    return NextResponse.json({ url: `${origin(req)}${sharePath(token)}` });
  } catch {
    return NextResponse.json({ error: "Could not create the link. Try again." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const scanId = await readScanId(req);
  if (!scanId) return NextResponse.json({ error: "Missing scan" }, { status: 400 });
  try {
    await revokeShare(user.id, scanId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not turn the link off. Try again." }, { status: 500 });
  }
}
