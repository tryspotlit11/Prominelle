import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { exchangeCode, listSites, saveGscConnection } from "@/lib/gsc";
import { siteOrigin } from "@/lib/site-url";

/* Google sends the founder back here with a one-time code. */
export async function GET(req: NextRequest) {
  const home = req.cookies.get("gsc_for")?.value === "traffic" ? "/app/traffic" : "/app/settings/connections";
  const back = (q: string) => {
    const res = NextResponse.redirect(`${siteOrigin()}${home}?gsc=${q}`);
    res.cookies.delete({ name: "gsc_for", path: "/api/gsc" });
    res.cookies.delete({ name: "gsc_state", path: "/api/gsc" });
    return res;
  };
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(`${siteOrigin()}/auth/sign-in?next=/app/settings/connections`);
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expected = req.cookies.get("gsc_state")?.value;
  if (req.nextUrl.searchParams.get("error")) return back("cancelled");
  if (!code || !state || !expected || state !== expected) return back("failed");
  try {
    const t = await exchangeCode(code);
    const sites = await listSites(t.accessToken);
    await saveGscConnection(user.id, t.refreshToken, t.email, sites);
    return back("connected");
  } catch (err) {
    console.error("[gsc/callback]", err);
    return back("failed");
  }
}
