import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PublishError, addConnection, deleteConnection, listConnections, PUBLISH_KINDS, type PublishKind } from "@/lib/publish";

/* Publishing connections (Settings → Connections, Content → Publish).
   GET                                             → { connections }
   POST { kind, siteUrl, secret, username?, collectionId? } → { connection }  (checked against the CMS first)
   DELETE { id }                                   → { ok } */

export const maxDuration = 30;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  return NextResponse.json({ connections: await listConnections(user.id) });
}

const s = (v: unknown, n = 500) => (typeof v === "string" ? v.slice(0, n) : "");

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = s(b?.kind, 20) as PublishKind;
  if (!PUBLISH_KINDS.some((k) => k.id === kind)) return NextResponse.json({ error: "Pick where to publish." }, { status: 400 });
  try {
    const connection = await addConnection(user.id, { kind, siteUrl: s(b?.siteUrl), secret: s(b?.secret, 2000), username: s(b?.username, 200), collectionId: s(b?.collectionId, 100) });
    return NextResponse.json({ connection });
  } catch (err) {
    if (err instanceof PublishError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[publish] connect failed:", err);
    return NextResponse.json({ error: "Couldn't connect. Try again." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { id?: unknown } | null;
  if (typeof b?.id !== "string") return NextResponse.json({ error: "Not found" }, { status: 404 });
  await deleteConnection(user.id, b.id);
  return NextResponse.json({ ok: true });
}
