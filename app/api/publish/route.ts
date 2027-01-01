import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isOauthKind } from "@/lib/publish-oauth";
import { PublishError, addConnection, addSignedIn, deleteConnection, listConnections, openGrant, setAllowPublish, PUBLISH_KINDS, type PublishKind } from "@/lib/publish";

/* Publishing connections (Settings → Connections, Content → Publish).
   GET                                             → { connections }
   POST { kind, siteUrl, secret, username?, target? } → { connection }  (checked against the app first)
                                                   or { ask, choices } when there is more than one blog: send again with target
   POST { kind, signedIn: true, target? }            the same, right after an Allow screen (token from the cookie)
   PATCH { id, allowPublish }                      → { connection }  publish from here, on or off (WordPress)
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
    if (b?.signedIn === true && isOauthKind(kind)) {
      const found = await addSignedIn(user.id, kind, openGrant(user.id, kind, req.cookies.get("pub_grant")?.value ?? ""), s(b.target, 200));
      const res = NextResponse.json(found);
      if ("connection" in found) res.cookies.delete({ name: "pub_grant", path: "/api/publish" });
      return res;
    }
    return NextResponse.json(await addConnection(user.id, { kind, siteUrl: s(b?.siteUrl), secret: s(b?.secret, 2000), username: s(b?.username, 200), target: s(b?.target, 200) }));
  } catch (err) {
    if (err instanceof PublishError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[publish] connect failed:", err);
    return NextResponse.json({ error: "Couldn't connect. Try again." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { id?: unknown; allowPublish?: unknown } | null;
  if (typeof b?.id !== "string" || typeof b.allowPublish !== "boolean") return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    return NextResponse.json({ connection: await setAllowPublish(user.id, b.id, b.allowPublish) });
  } catch (err) {
    if (err instanceof PublishError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[publish] switch failed:", err);
    return NextResponse.json({ error: "Couldn't save that. Try again." }, { status: 500 });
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
