import { unstable_cache } from "next/cache";
import { createPolar } from "@polar-sh/sdk/2026-10";
import { createAdminClient } from "@/lib/supabase/admin";
import { FOUNDING_SPOTS, type BillingInterval, type PaidPlanId, type PlanId } from "@/lib/plans";

/* Payments through Polar (merchant of record; pays out to Pakistan).

   Test first: POLAR_SERVER defaults to "sandbox", where cards are fake and
   no money moves. Going live = production ids and secrets plus
   POLAR_SERVER=production. `node scripts/polar-setup.mjs` creates the
   products and founding discounts in either environment and prints the
   ids below.

     POLAR_PRO_PRODUCT_ID             Pro, $29 a month
     POLAR_PRO_YEARLY_PRODUCT_ID      Pro, $290 a year (optional)
     POLAR_FOUNDING_DISCOUNT_ID       $10 off monthly, forever (optional)
     POLAR_FOUNDING_YEARLY_DISCOUNT_ID $100 off yearly, forever (optional)
     POLAR_GROWTH_PRODUCT_ID          Growth, $99 a month (21 Dec)
     POLAR_GROWTH_YEARLY_PRODUCT_ID   Growth, $990 a year (optional)
     POLAR_GROWTH_FOUNDING_DISCOUNT_ID        $40 off monthly, forever
     POLAR_GROWTH_FOUNDING_YEARLY_DISCOUNT_ID $400 off yearly, forever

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
  monthlyDiscount: process.env.POLAR_FOUNDING_DISCOUNT_ID || null,
  yearlyDiscount: process.env.POLAR_FOUNDING_YEARLY_DISCOUNT_ID || null,
});

const growthEnv = () => ({
  monthlyProduct: process.env.POLAR_GROWTH_PRODUCT_ID || null,
  yearlyProduct: process.env.POLAR_GROWTH_YEARLY_PRODUCT_ID || null,
  monthlyDiscount: process.env.POLAR_GROWTH_FOUNDING_DISCOUNT_ID || null,
  yearlyDiscount: process.env.POLAR_GROWTH_FOUNDING_YEARLY_DISCOUNT_ID || null,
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

/* ── Founding price ──────────────────────────────────────────────────────
   The first 100 customers, monthly and yearly together, get the founding
   price. Polar caps each discount at 100 on its own; the shared count is
   enforced here, before a checkout is opened. Cached for 5 minutes so the
   pricing page doesn't call Polar on every view. */

async function countFoundingRedemptions(): Promise<number | null> {
  const { monthlyDiscount, yearlyDiscount } = env();
  if (!process.env.POLAR_ACCESS_TOKEN || !monthlyDiscount) return null;
  const g = growthEnv();
  /* one count of 100 across both plans, monthly and yearly */
  const ids = [monthlyDiscount, yearlyDiscount, g.monthlyDiscount, g.yearlyDiscount].filter((id): id is string => Boolean(id));
  try {
    const found = await Promise.all(ids.map((id) => polar().discounts.get(id)));
    return found.reduce((sum, d) => sum + (d.redemptions_count ?? 0), 0);
  } catch (err) {
    console.error("[billing] founding count failed:", err);
    return null;
  }
}

const cachedRedemptions = unstable_cache(countFoundingRedemptions, ["founding-redemptions"], {
  revalidate: 300,
});

/** Founding spots left, or null when it can't be known (billing off,
    Polar unreachable). Callers show the founding offer without a number
    when null. */
export async function foundingSpotsLeft(): Promise<number | null> {
  const used = await cachedRedemptions();
  if (used === null) return null;
  return Math.max(0, FOUNDING_SPOTS - used);
}

/** A Polar checkout for Pro, tied to this user. Applies the founding
    discount while spots remain. Returns the page to send them to. */
export async function createProCheckout(
  user: { id: string; email?: string | null },
  interval: BillingInterval = "month",
): Promise<string> {
  return createCheckout(user, "pro", interval);
}

/** A Polar checkout for a plan, tied to this user. Applies the founding
    discount while spots remain. */
export async function createCheckout(
  user: { id: string; email?: string | null },
  plan: PaidPlanId,
  interval: BillingInterval = "month",
): Promise<string> {
  const ids = envFor(plan);
  const yearly = interval === "year" && ids.yearlyProduct;
  const productId = yearly ? ids.yearlyProduct : ids.monthlyProduct;
  if (!productId) throw new Error(`Polar product for ${plan} not configured.`);

  const discountId = yearly ? ids.yearlyDiscount : ids.monthlyDiscount;
  /* fresh count, not the cached one: the 100th spot must not be sold twice */
  const used = discountId ? await countFoundingRedemptions() : null;
  const founding = discountId && used !== null && used < FOUNDING_SPOTS ? discountId : null;

  const base = {
    products: [productId],
    external_customer_id: user.id,
    ...(user.email ? { customer_email: user.email } : {}),
    success_url: `${siteUrl()}/app/settings/plan?checkout=success`,
    return_url: `${siteUrl()}/pricing`,
    metadata: { user_id: user.id, plan, interval: yearly ? "year" : "month" },
  };

  if (founding) {
    try {
      const checkout = await polar().checkouts.create({ ...base, discount_id: founding });
      return checkout.url;
    } catch (err) {
      /* a discount that just ran out (or was archived) must not block the
         sale: open the checkout at the list price instead */
      console.warn("[billing] founding discount refused, using list price:", err);
    }
  }
  const checkout = await polar().checkouts.create(base);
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
    const status = (err as { statusCode?: number; status?: number })?.statusCode ?? (err as { status?: number })?.status;
    /* 404: no Polar customer yet → free. Anything else is an outage:
       leave the plan as it is rather than downgrade a paying user. */
    if (status !== 404) throw err;
  }

  const { error } = await createAdminClient().from("profiles").update({ plan }).eq("id", userId);
  if (error) throw new Error(`Could not save plan: ${error.message}`);
  return plan;
}
