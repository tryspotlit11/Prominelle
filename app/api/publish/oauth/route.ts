import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PublishError } from "@/lib/publish";
import { isOauthKind, oauthUrl } from "@/lib/publish-oauth";
import { requestOrigin } from "@/lib/request-origin";

/* POST { kind } → { url }: the app's own "Allow" screen (Notion, Webflow,
   WordPress.com). After Allow, the person comes back to ./callback. */

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { kind?: unknown } | null;
  if (!isOauthKind(b?.kind)) return NextResponse.json({ error: "Pick where to publish." }, { status: 400 });
  const origin = requestOrigin(req.headers);
  try {
    const state = randomBytes(24).toString("base64url");
    const res = NextResponse.json({ url: oauthUrl(b.kind, `${origin}/api/publish/oauth/callback`, state) });
    res.cookies.set("pub_state", JSON.stringify({ state, kind: b.kind }), { httpOnly: true, secure: origin.startsWith("https://"), sameSite: "lax", path: "/api/publish", maxAge: 900 });
    return res;
  } catch (err) {
    if (err instanceof PublishError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[publish/oauth] start failed:", err);
    return NextResponse.json({ error: "Couldn't connect. Try again." }, { status: 500 });
  }
}
