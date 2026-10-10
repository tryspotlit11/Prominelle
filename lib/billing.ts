import { createPolar } from "@polar-sh/sdk/2026-10";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PlanId } from "@/lib/plans";

/* Payments through Polar (merchant of record; pays out to Pakistan).

   Test first: POLAR_SERVER defaults to "sandbox", where cards are fake and
   no money moves. Going live = a production access token, product id and
   webhook secret, plus POLAR_SERVER=production.

   One rule keeps the plan honest: Polar is the source of truth. Whenever
   anything happens (a webhook, the return from checkout), we ask Polar for
   the customer's current subscriptions and set profiles.plan from that —
   so events arriving late or out of order can't leave a wrong plan.
   Customers are linked by our user id (Polar "external customer id"), so
   no extra column is needed. Only the service role may write the plan
   (migration 018). */

export function billingEnabled(): boolean {
  return Boolean(process.env.POLAR_ACCESS_TOKEN && process.env.POLAR_PRO_PRODUCT_ID);
}

export function polarEnvironment(): "sandbox" | "production" {
  return process.env.POLAR_SERVER === "production" ? "production" : "sandbox";
}

function polar() {
  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  if (!accessToken) throw new Error("POLAR_ACCESS_TOKEN not configured.");
  return createPolar({ accessToken, environment: polarEnvironment(), timeout: 20 });
}

function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** A Polar checkout for Pro, tied to this user. Returns the page to send
    them to. */
export async function createProCheckout(user: { id: string; email?: string | null }): Promise<string> {
  const productId = process.env.POLAR_PRO_PRODUCT_ID;
  if (!productId) throw new Error("POLAR_PRO_PRODUCT_ID not configured.");
  const checkout = await polar().checkouts.create({
    products: [productId],
    external_customer_id: user.id,
    ...(user.email ? { customer_email: user.email } : {}),
    success_url: `${siteUrl()}/app/settings/plan?checkout=success`,
    return_url: `${siteUrl()}/app/settings/plan`,
    metadata: { user_id: user.id },
  });
  return checkout.url;
}

/** The Polar customer portal (cancel, change card, invoices). */
export async function createPortalUrl(userId: string): Promise<string> {
  const session = await polar().customerSessions.create({
    external_customer_id: userId,
    return_url: `${siteUrl()}/app/settings/plan`,
  });
  return session.customer_portal_url;
}

/** Ask Polar what this user is paying for right now, and save it as their
    plan. A user Polar has never seen is on Free. Returns the plan set. */
export async function syncPlanFromPolar(userId: string): Promise<PlanId> {
  const productId = process.env.POLAR_PRO_PRODUCT_ID;
  let plan: PlanId = "free";
  try {
    const state = await polar().customers.getStateExternal(userId);
    /* active_subscriptions holds active and trialing ones, including a
       cancelled one that runs to the end of its paid period */
    const pro = state.active_subscriptions.some((s) => s.product_id === productId);
    plan = pro ? "pro" : "free";
  } catch (err) {
    const status = (err as { statusCode?: number; status?: number })?.statusCode ?? (err as { status?: number })?.status;
    /* 404: no Polar customer yet → Free. Anything else is an outage:
       leave the plan as it is rather than downgrade a paying user. */
    if (status !== 404) throw err;
  }

  const { error } = await createAdminClient().from("profiles").update({ plan }).eq("id", userId);
  if (error) throw new Error(`Could not save plan: ${error.message}`);
  return plan;
}
