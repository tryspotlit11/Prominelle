import { createPolar } from "@polar-sh/sdk/2026-10";
import { createAdminClient } from "@/lib/supabase/admin";
import type { BillingInterval, PaidPlanId, PlanId } from "@/lib/plans";

/* Payments through Polar (merchant of record; pays out to Pakistan).

   Test first: POLAR_SERVER defaults to "sandbox", where cards are fake and
   no money moves. Going live = production ids and secrets plus
   POLAR_SERVER=production. `node scripts/polar-setup.mjs` creates the
   products in either environment and prints the ids below. There are no
   discounts (founder, 23 Dec): checkout always opens at the list price.

     POLAR_PRO_PRODUCT_ID             Pro, $29 a month
     POLAR_PRO_YEARLY_PRODUCT_ID      Pro, $290 a year (optional)
     POLAR_GROWTH_PRODUCT_ID          Growth, $99 a month (21 Dec)
     POLAR_GROWTH_YEARLY_PRODUCT_ID   Growth, $990 a year (optional)

   One rule keeps the plan honest: Polar is the source of truth. Whenever
   anything happens (a webhook, the return from checkout), we ask Polar for
   the customer's current subscriptions and set profiles.plan from that —
   so events arriving late or out of order can't leave a wrong plan.
   Customers are linked by our user id (Polar "external customer id"), so
   no extra column is needed. Only the service role may write the plan
   (migration 018). */

const env = () => ({
  monthlyProduct: process.env.POLAR_PRO_PRODUCT_ID || null,
  yearlyProduct: process.env.POLAR_PRO_YEARLY_PRODUCT_ID || null,
});

const growthEnv = () => ({
  monthlyProduct: process.env.POLAR_GROWTH_PRODUCT_ID || null,
  yearlyProduct: process.env.POLAR_GROWTH_YEARLY_PRODUCT_ID || null,
});

const envFor = (plan: PaidPlanId) => (plan === "growth" ? growthEnv() : env());

/** Growth can be bought once its Polar product exists in this environment. */
export function growthEnabled(): boolean {
  return billingEnabled() && Boolean(growthEnv().monthlyProduct);
}

export function billingEnabled(): boolean {
  return Boolean(process.env.POLAR_ACCESS_TOKEN && env().monthlyProduct);
}

/** Yearly is offered only once its product exists in this environment. */
export function yearlyEnabled(): boolean {
  return billingEnabled() && Boolean(env().yearlyProduct);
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

/** A Polar checkout for a plan, tied to this user, at the list price.
    Returns the page to send them to. */
export async function createCheckout(
  user: { id: string; email?: string | null },
  plan: PaidPlanId,
  interval: BillingInterval = "month",
): Promise<string> {
  const ids = envFor(plan);
  const yearly = interval === "year" && ids.yearlyProduct;
  const productId = yearly ? ids.yearlyProduct : ids.monthlyProduct;
  if (!productId) throw new Error(`Polar product for ${plan} not configured.`);

  const checkout = await polar().checkouts.create({
    products: [productId],
    external_customer_id: user.id,
    ...(user.email ? { customer_email: user.email } : {}),
    success_url: `${siteUrl()}/app/settings/plan?checkout=success`,
    return_url: `${siteUrl()}/pricing`,
    metadata: { user_id: user.id, plan, interval: yearly ? "year" : "month" },
  });
  return checkout.url;
}

function errorStatus(err: unknown): number | undefined {
  const e = err as { statusCode?: number; status?: number } | null;
  return e?.statusCode ?? e?.status;
}

/** Does this user already pay for a plan? Asked fresh from Polar, not from
    profiles.plan. Someone who does must change that subscription (in the
    portal), never open a checkout for a second one. An outage throws: no
    checkout is safer than charging twice. */
export async function hasActiveSubscription(userId: string): Promise<boolean> {
  try {
    const state = await polar().customers.getStateExternal(userId);
    return state.active_subscriptions.length > 0;
  } catch (err) {
    if (errorStatus(err) === 404) return false; /* never bought anything */
    throw err;
  }
}

/** The Polar customer portal (change plan, cancel, change card, invoices). */
export async function createPortalUrl(userId: string): Promise<string> {
  const session = await polar().customerSessions.create({
    external_customer_id: userId,
    /* billing=updated makes the plan page re-read the plan from Polar */
    return_url: `${siteUrl()}/app/settings/plan?billing=updated`,
  });
  return session.customer_portal_url;
}

/** Ask Polar what this user is paying for right now, and save it as their
    plan. A user Polar has never seen is on the free scan. Returns the plan
    set. */
export async function syncPlanFromPolar(userId: string): Promise<PlanId> {
  const { monthlyProduct, yearlyProduct } = env();
  const proProducts = [monthlyProduct, yearlyProduct].filter(Boolean);
  const g = growthEnv();
  const growthProducts = [g.monthlyProduct, g.yearlyProduct].filter(Boolean);
  let plan: PlanId = "free";
  try {
    const state = await polar().customers.getStateExternal(userId);
    /* active_subscriptions holds active and trialing ones, including a
       cancelled one that runs to the end of its paid period */
    const subs = state.active_subscriptions;
    /* Growth wins when both are active (an upgrade mid-period) */
    plan = subs.some((s) => growthProducts.includes(s.product_id))
      ? "growth"
      : subs.some((s) => proProducts.includes(s.product_id))
        ? "pro"
        : "free";
  } catch (err) {
    /* 404: no Polar customer yet → free. Anything else is an outage:
       leave the plan as it is rather than downgrade a paying user. */
    if (errorStatus(err) !== 404) throw err;
  }

  const { error } = await createAdminClient().from("profiles").update({ plan }).eq("id", userId);
  if (error) throw new Error(`Could not save plan: ${error.message}`);
  return plan;
}
