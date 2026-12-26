import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { GA_SCOPE } from "@/lib/ga";
import { GSC_SCOPE, gscEnabled, gscRedirectUri } from "@/lib/gsc";
import { siteOrigin } from "@/lib/site-url";

/* Start the Google sign-in, read-only. ?for=traffic also asks for Google
   Analytics and comes back to AI traffic. */
export async function GET(req: NextRequest) {
  const goal = req.nextUrl.searchParams.get("for") === "traffic" ? "traffic" : "";
  const home = goal ? "/app/traffic" : "/app/settings/connections";
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(`${siteOrigin()}/auth/sign-in?next=${home}`);
  if (!gscEnabled()) return NextResponse.redirect(`${siteOrigin()}${home}?gsc=unavailable`);
  const state = randomBytes(24).toString("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: gscRedirectUri(),
    response_type: "code",
    scope: `openid email ${GSC_SCOPE}${goal ? ` ${GA_SCOPE}` : ""}`,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  }).toString();
  const res = NextResponse.redirect(url.toString());
  res.cookies.set("gsc_state", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/gsc", maxAge: 600 });
  if (goal) res.cookies.set("gsc_for", goal, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/gsc", maxAge: 600 });
  else res.cookies.delete({ name: "gsc_for", path: "/api/gsc" });
  return res;
}
