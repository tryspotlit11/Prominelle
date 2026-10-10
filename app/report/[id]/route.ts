import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listClients } from "@/lib/clients";
import { getScan, getScanOwnerId } from "@/lib/store";

/* The standalone report page was removed on 8 Oct 2026 (founder): every
   report now lives in the app. Old links (weekly emails, bookmarks, the
   clients list) still land somewhere useful: signed in as the scan's
   owner, this picks that scan's brand and opens its Overview; signed out,
   it goes to sign-in and comes back here. Nothing about the scan is shown
   to anyone else. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const to = (path: string) => NextResponse.redirect(new URL(path, req.url));

  const user = await getCurrentUser();
  if (!user) return to(`/auth/sign-in?next=${encodeURIComponent(`/report/${id}`)}`);

  const res = to("/app");
  if ((await getScanOwnerId(id).catch(() => null)) !== user.id) return res;

  const scan = await getScan(id).catch(() => null);
  const client = scan ? (await listClients(user.id).catch(() => [])).find((c) => c.domain === scan.domain) : undefined;
  if (client) {
    res.cookies.set("rr_active_client", client.id, {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}
