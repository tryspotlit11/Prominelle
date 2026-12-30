import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PublishError, wordpressApproveUrl } from "@/lib/publish";
import { requestOrigin } from "@/lib/request-origin";

/* POST { siteUrl } → { url }: the site's own WordPress approve screen. After
   Yes, WordPress sends the person to ./callback. */

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { siteUrl?: unknown } | null;
  const siteUrl = typeof b?.siteUrl === "string" ? b.siteUrl.slice(0, 500) : "";
  if (!siteUrl.trim()) return NextResponse.json({ error: "Add your site address." }, { status: 400 });
  const origin = requestOrigin(req.headers);
  if (!origin.startsWith("https://")) return NextResponse.json({ error: "WordPress only approves https addresses, so this works on the live site. Here, connect with a password instead." }, { status: 400 });
  try {
    const { url, site, state } = await wordpressApproveUrl(siteUrl, (st) => `${origin}/api/publish/wordpress/callback?state=${st}`);
    const res = NextResponse.json({ url });
    res.cookies.set("wp_connect", JSON.stringify({ state, site }), { httpOnly: true, secure: true, sameSite: "lax", path: "/api/publish/wordpress", maxAge: 900 });
    return res;
  } catch (err) {
    if (err instanceof PublishError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[publish/wordpress] start failed:", err);
    return NextResponse.json({ error: "Couldn't reach your site. Try again." }, { status: 500 });
  }
}
