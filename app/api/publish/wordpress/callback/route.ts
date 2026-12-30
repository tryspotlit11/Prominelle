import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PublishError, addConnection } from "@/lib/publish";
import { requestOrigin } from "@/lib/request-origin";

/* WordPress sends the person back here after Yes or No, with the username
   and the new application password in the address (that is how WordPress
   does it). We save it and move on at once, so it doesn't stay in the
   address bar, and we never log it. The site comes from our own cookie,
   not from the address. */

export const maxDuration = 30;

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function GET(req: NextRequest) {
  const origin = requestOrigin(req.headers);
  const back = (q: string) => {
    const res = NextResponse.redirect(`${origin}/app/settings/connections?publish=${q}#publishing`);
    res.cookies.delete({ name: "wp_connect", path: "/api/publish/wordpress" });
    res.headers.set("Referrer-Policy", "no-referrer");
    res.headers.set("Cache-Control", "no-store");
    return res;
  };
  const user = await getCurrentUser();
  if (!user) return back("failed");
  const q = req.nextUrl.searchParams;
  let saved: { state?: unknown; site?: unknown } = {};
  try {
    saved = JSON.parse(req.cookies.get("wp_connect")?.value ?? "{}") ?? {};
  } catch {
    /* no usable cookie: fails the check below */
  }
  const state = q.get("state") ?? "";
  if (typeof saved.state !== "string" || typeof saved.site !== "string" || !state || !same(state, saved.state)) return back("failed");
  if (q.get("success") === "false") return back("cancelled");
  const username = q.get("user_login") ?? "";
  const secret = q.get("password") ?? "";
  if (!username || !secret) return back("failed");
  try {
    await addConnection(user.id, { kind: "wordpress", siteUrl: saved.site, username: username.slice(0, 200), secret: secret.slice(0, 200) });
    return back("connected");
  } catch (err) {
    console.error("[publish/wordpress] save failed:", err instanceof PublishError ? err.message : "unexpected error");
    return back("failed");
  }
}
