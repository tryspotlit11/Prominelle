import { NextRequest, NextResponse } from "next/server";
import { webhooks } from "@polar-sh/sdk/2026-10";
import { syncPlanFromPolar } from "@/lib/billing";

/* Polar calls this when a subscription or order changes. The signature is
   checked first; then, whatever the event, we re-read that customer's
   current subscriptions from Polar and set their plan (lib/billing.ts), so
   duplicate or out-of-order events are harmless.

   Set in Polar → Settings → Webhooks: URL <site>/api/webhooks/polar, format
   "Raw", events subscription.* and order.paid; its secret goes in
   POLAR_WEBHOOK_SECRET. (A localhost dev server can't receive webhooks;
   the return from checkout syncs the plan instead.) */
export async function POST(req: NextRequest) {
  const secret = process.env.POLAR_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhooks not configured." }, { status: 503 });

  const body = await req.text();
  let event: { type: string; data: Record<string, unknown> };
  try {
    event = (await webhooks.validateEvent(
      body,
      {
        "webhook-id": req.headers.get("webhook-id") ?? "",
        "webhook-timestamp": req.headers.get("webhook-timestamp") ?? "",
        "webhook-signature": req.headers.get("webhook-signature") ?? "",
      },
      secret,
    )) as unknown as { type: string; data: Record<string, unknown> };
  } catch (err) {
    if (err instanceof webhooks.PolarWebhookVerificationError) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }
    /* an event type this API version doesn't know: acknowledge, ignore */
    if (err instanceof webhooks.PolarWebhookUnknownTypeError) {
      return NextResponse.json({ ok: true, ignored: true });
    }
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (!event.type.startsWith("subscription.") && event.type !== "order.paid") {
    return NextResponse.json({ ok: true, ignored: event.type });
  }

  const customer = event.data.customer as { external_id?: string | null } | undefined;
  const meta = event.data.metadata as { user_id?: unknown } | undefined;
  const userId = customer?.external_id || (typeof meta?.user_id === "string" ? meta.user_id : null);
  if (!userId) {
    console.warn(`[polar webhook] ${event.type} without a linked user; ignored`);
    return NextResponse.json({ ok: true, ignored: "no user" });
  }

  try {
    const plan = await syncPlanFromPolar(userId);
    return NextResponse.json({ ok: true, plan });
  } catch (err) {
    /* 500 makes Polar retry later */
    console.error("[polar webhook] plan sync failed:", err);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
