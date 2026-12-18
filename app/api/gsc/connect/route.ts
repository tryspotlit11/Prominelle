import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { GSC_SCOPE, gscEnabled, gscRedirectUri } from "@/lib/gsc";
import { siteOrigin } from "@/lib/site-url";

/* Start the Google sign-in for Search Console (read-only). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(`${siteOrigin()}/auth/sign-in?next=/app/settings/connections`);
  if (!gscEnabled()) return NextResponse.redirect(`${siteOrigin()}/app/settings/connections?gsc=unavailable`);
  const state = randomBytes(24).toString("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: gscRedirectUri(),
    response_type: "code",
    scope: `openid email ${GSC_SCOPE}`,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  }).toString();
  const res = NextResponse.redirect(url.toString());
  res.cookies.set("gsc_state", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/gsc", maxAge: 600 });
  return res;
}
