import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { billingEnabled, createCheckout, createPortalUrl, growthEnabled, hasActiveSubscription } from "@/lib/billing";

/* "Get Pro" → a Polar checkout for the signed-in user. Built here on the
   server, so the customer id is always the caller's own (a checkout link
   with ids in the URL could be edited to pay for someone else).
   ?interval=year picks the yearly plan. Signed-out visitors sign in first
   and come straight back here, so the click still ends at the checkout.
   Someone already paying goes to the Polar portal instead: there the same
   subscription changes plan, so they never pay for Pro and Growth at once. */
export async function GET(req: NextRequest) {
  const interval = req.nextUrl.searchParams.get("interval") === "year" ? "year" : "month";
  const plan = req.nextUrl.searchParams.get("plan") === "growth" ? "growth" : "pro";
  const back = new URL("/app/settings/plan", req.nextUrl.origin);
  const user = await getCurrentUser();
  if (!user?.id) {
    const signIn = new URL("/auth/sign-in", req.nextUrl.origin);
    signIn.searchParams.set("next", `/api/billing/checkout?plan=${plan}&interval=${interval}`);
    return NextResponse.redirect(signIn, 303);
  }
  if (!billingEnabled() || (plan === "growth" && !growthEnabled())) {
    back.searchParams.set("billing", "off");
    return NextResponse.redirect(back, 303);
  }
  try {
    if (await hasActiveSubscription(user.id)) {
      return NextResponse.redirect(await createPortalUrl(user.id), 303);
    }
    const url = await createCheckout({ id: user.id, email: user.email }, plan, interval);
    return NextResponse.redirect(url, 303);
  } catch (err) {
    console.error("[billing] checkout failed:", err);
    back.searchParams.set("billing", "error");
    return NextResponse.redirect(back, 303);
  }
}
