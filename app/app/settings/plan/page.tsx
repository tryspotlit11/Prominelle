import type { Metadata } from "next";
import UsageMeter from "@/components/app/UsageMeter";
import { SettingsCard, SettingsRow } from "@/components/app/settings/SettingsCard";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/components/app/features/ui";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { getCurrentUser } from "@/lib/auth";
import { getEntitlements } from "@/lib/entitlements";
import { PRICING, getPlan } from "@/lib/plans";
import { billingEnabled, foundingSpotsLeft, polarEnvironment, syncPlanFromPolar, yearlyEnabled } from "@/lib/billing";

export const metadata: Metadata = { title: "Plan & usage" };

/* Settings → Plan & usage: your plan, the one paid plan (Pro, with the
   founding price while it lasts), and the way to upgrade (Polar checkout)
   or manage billing (Polar portal). Coming back from a
   checkout syncs the plan from Polar straight away, so it never waits on
   the webhook. */
export default async function PlanSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; billing?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { checkout, billing } = await searchParams;

  let notice: { tone: "ok" | "warn"; text: string } | null = null;
  if (checkout === "success" && billingEnabled()) {
    try {
      const plan = await syncPlanFromPolar(user.id);
      notice =
        plan === "pro"
          ? { tone: "ok", text: "You're on Pro. Thank you!" }
          : { tone: "warn", text: "Payment received. Your plan updates in a minute — refresh this page." };
    } catch (err) {
      console.error("[billing] sync after checkout failed:", err);
      notice = { tone: "warn", text: "Payment received. Your plan updates in a minute — refresh this page." };
    }
  } else if (billing === "off") {
    notice = { tone: "warn", text: "Payments aren't switched on yet." };
  } else if (billing === "error") {
    notice = { tone: "warn", text: "Couldn't open billing. Please try again in a minute." };
  }

  const ent = await getEntitlements(user.id);
  const current = getPlan(ent.planId);
  const resets = new Date(ent.periodEnd).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const onPro = ent.planId !== "free";
  const testMode = billingEnabled() && polarEnvironment() === "sandbox";

  return (
    <>
      {notice && (
        <p
          role="status"
          className={`rounded-[12px] border px-4 py-3 text-body-13 ${
            notice.tone === "ok" ? "border-accent/30 bg-accent/[0.08] text-ink" : "border-white/[0.1] bg-white/[0.03] text-ink-secondary"
          }`}
        >
          {notice.text}
        </p>
      )}

      <SettingsCard id="plan" title="Plan">
        <SettingsRow
          title={
            <span className="flex items-center gap-2">
              {current.name}
              <span className="rounded-full border border-white/[0.1] px-2 py-px text-[11px] font-[500] text-ink-secondary">Current</span>
              {testMode && (
                <span className="rounded-full border border-amber-400/30 px-2 py-px text-[11px] font-[500] text-amber-300">Test mode</span>
              )}
            </span>
          }
          description={`${current.tagline}. Usage resets ${resets}.`}
          control={
            /* the internal Founder plan has no Polar subscription to manage */
            ent.planId === "pro" ? (
              <a href="/api/billing/portal" className={`${BTN_SECONDARY} min-h-9 text-body-13`}>
                Manage billing
                <ArrowRightIcon size={13} />
              </a>
            ) : undefined
          }
        />
      </SettingsCard>

      {!onPro && <ProOffer spotsLeft={await foundingSpotsLeft()} yearly={yearlyEnabled()} />}

      <SettingsCard id="usage" title="Usage this month" description="Weekly re-checks count as scans.">
        <div className="px-5 py-2 sm:px-6">
          <UsageMeter entitlements={ent} />
        </div>
      </SettingsCard>
    </>
  );
}

function ProOffer({ spotsLeft, yearly }: { spotsLeft: number | null; yearly: boolean }) {
  const pro = getPlan("pro");
  const F = PRICING.founding;
  const founding = spotsLeft === null || spotsLeft > 0;
  const lines = [
    "25 buying questions per brand, re-checked every week",
    `Up to ${pro.brands} brands and ${pro.scansPerMonth} scans a month`,
    `${pro.contentPerMonth} pages a month written or improved by AI`,
    "Every cited page, competitors and sentiment",
  ];
  return (
    <SettingsCard id="plans" title="Spotlit Pro">
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div>
          {founding && (
            <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-spot/[0.12] px-2.5 py-0.5 text-[12px] font-[500] text-spot">
              Founding price{spotsLeft !== null ? ` · ${spotsLeft} of ${F.spots} spots left` : ""}
            </p>
          )}
          <p className="text-ink">
            <span className="numeric text-[32px] font-[600]">${founding ? F.monthly : PRICING.monthly}</span>
            {founding && <span className="numeric ml-2 text-body-15 text-ink-muted line-through">${PRICING.monthly}</span>}
            <span className="text-body-13 text-ink-muted"> / month</span>
          </p>
          <p className="mt-1 text-body-13 text-ink-muted">
            {founding
              ? `Kept for as long as you stay subscribed.${yearly ? ` Or $${F.yearly} a year (2 months free).` : ""}`
              : yearly
                ? `Or $${PRICING.yearly} a year (2 months free).`
                : "Cancel any time."}
          </p>
        </div>
        <ul className="flex flex-col gap-1.5 text-body-13 text-ink-secondary">
          {lines.map((l) => (
            <li key={l}>· {l}</li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <a href="/api/billing/checkout?interval=month" className={`${BTN_PRIMARY} min-w-40`}>
            Get Pro monthly
          </a>
          {yearly && (
            <a href="/api/billing/checkout?interval=year" className={`${BTN_SECONDARY} min-w-40`}>
              Get Pro yearly
            </a>
          )}
        </div>
        <p className="text-body-13 text-ink-muted">Secure checkout by Polar · Cancel any time · 14-day refund</p>
      </div>
    </SettingsCard>
  );
}
