import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PublishError, addSignedIn, sealGrant } from "@/lib/publish";
import { type OauthKind, isOauthKind, oauthFinish } from "@/lib/publish-oauth";
import { requestOrigin } from "@/lib/request-origin";

/* Back from Notion, Webflow or WordPress.com. We swap the code for a token,
   find the blog and save. With more than one blog, the token waits
   (encrypted, 15 minutes) in a cookie only our server reads, and Settings
   asks which one. */

export const maxDuration = 30;

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function GET(req: NextRequest) {
  const origin = requestOrigin(req.headers);
  const secure = origin.startsWith("https://");
  const back = (status: string, kind?: OauthKind) => {
    const res = NextResponse.redirect(`${origin}/app/settings/connections?publish=${status}${kind ? `&app=${kind}` : ""}#publishing`);
    res.cookies.delete({ name: "pub_state", path: "/api/publish" });
    res.headers.set("Referrer-Policy", "no-referrer");
    res.headers.set("Cache-Control", "no-store");
    return res;
  };
  const user = await getCurrentUser();
  if (!user) return back("failed");
  let saved: { state?: unknown; kind?: unknown } = {};
  try {
    saved = JSON.parse(req.cookies.get("pub_state")?.value ?? "{}") ?? {};
  } catch {
    /* no usable cookie: fails the check below */
  }
  const q = req.nextUrl.searchParams;
  const state = q.get("state") ?? "";
  if (typeof saved.state !== "string" || !isOauthKind(saved.kind) || !state || !same(state, saved.state)) return back("failed");
  const kind = saved.kind;
  if (q.get("error")) return back(q.get("error") === "access_denied" ? "cancelled" : "failed", kind);
  const code = q.get("code") ?? "";
  if (!code) return back("failed", kind);
  try {
    const grant = await oauthFinish(kind, code, `${origin}/api/publish/oauth/callback`);
    const found = await addSignedIn(user.id, kind, grant, "");
    if ("connection" in found) return back("connected", kind);
    const res = back("choose", kind);
    res.cookies.set("pub_grant", sealGrant(user.id, kind, grant), { httpOnly: true, secure, sameSite: "lax", path: "/api/publish", maxAge: 900 });
    return res;
  } catch (err) {
    console.error(`[publish/oauth] ${kind} failed:`, err instanceof PublishError ? err.message : "unexpected error");
    return back("failed", kind);
  }
}
