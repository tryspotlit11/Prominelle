import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { billingEnabled, createProCheckout } from "@/lib/billing";

/* "Upgrade to Pro" → a Polar checkout for the signed-in user. Built here on
   the server, so the customer id is always the caller's own (a checkout
   link with ids in the URL could be edited to pay for someone else). */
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
    const url = await createProCheckout({ id: user.id, email: user.email });
    return NextResponse.redirect(url, 303);
  } catch (err) {
    console.error("[billing] checkout failed:", err);
    back.searchParams.set("billing", "error");
    return NextResponse.redirect(back, 303);
  }
}
