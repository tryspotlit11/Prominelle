import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { billingEnabled, createPortalUrl } from "@/lib/billing";

/* "Manage billing" → Polar's customer portal (cancel, card, invoices). */
export async function GET(req: NextRequest) {
  const back = new URL("/app/settings/plan", req.nextUrl.origin);
  const user = await getCurrentUser();
  if (!user?.id) {
    const signIn = new URL("/auth/sign-in", req.nextUrl.origin);
    signIn.searchParams.set("next", "/app/settings/plan");
    return NextResponse.redirect(signIn, 303);
  }
  if (!billingEnabled()) {
    back.searchParams.set("billing", "off");
    return NextResponse.redirect(back, 303);
  }
  try {
    return NextResponse.redirect(await createPortalUrl(user.id), 303);
  } catch (err) {
    console.error("[billing] portal failed:", err);
    back.searchParams.set("billing", "error");
    return NextResponse.redirect(back, 303);
  }
}
