import type { Metadata } from "next";
import UsageMeter from "@/components/app/UsageMeter";
import { SettingsCard, SettingsRow } from "@/components/app/settings/SettingsCard";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/components/app/features/ui";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { getCurrentUser } from "@/lib/auth";
import { getEntitlements } from "@/lib/entitlements";
import { getPlan, type Plan } from "@/lib/plans";
import { billingEnabled, polarEnvironment, syncPlanFromPolar } from "@/lib/billing";

export const metadata: Metadata = { title: "Plan & usage" };

/* Settings → Plan & usage: your plan, Free vs Pro, and the way to upgrade
   (Polar checkout) or manage billing (Polar portal). Coming back from a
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
            onPro ? (
              <a href="/api/billing/portal" className={`${BTN_SECONDARY} min-h-9 text-body-13`}>
                Manage billing
                <ArrowRightIcon size={13} />
              </a>
            ) : undefined
          }
        />
      </SettingsCard>

      <SettingsCard id="plans" title="Plans">
        <div className="grid gap-3 p-3 sm:grid-cols-2">
          <PlanCard plan={getPlan("free")} current={ent.planId === "free"} />
          <PlanCard
            plan={getPlan("pro")}
            current={onPro}
            action={
              onPro ? null : (
                <a href="/api/billing/checkout" className={`${BTN_PRIMARY} w-full`}>
                  Upgrade to Pro
                </a>
              )
            }
          />
        </div>
      </SettingsCard>

      <SettingsCard id="usage" title="Usage this month" description="Weekly re-checks count as scans.">
        <div className="px-5 py-2 sm:px-6">
          <UsageMeter entitlements={ent} />
        </div>
      </SettingsCard>
    </>
  );
}

function PlanCard({ plan, current, action }: { plan: Plan; current: boolean; action?: React.ReactNode }) {
  const lines = [
    `${plan.brands} ${plan.brands === 1 ? "brand" : "brands"}`,
    `${plan.scansPerMonth ?? "Unlimited"} scans a month`,
    "Real ChatGPT answers",
    "Weekly re-check",
  ];
  return (
    <div
      className={`flex flex-col gap-4 rounded-[14px] border p-5 ${
        current ? "border-accent/40 bg-accent/[0.04]" : "border-white/[0.08] bg-white/[0.015]"
      }`}
    >
      <div>
        <p className="text-body-15 font-[550] text-ink">{plan.name}</p>
        <p className="mt-1 text-body-13 text-ink-muted">{plan.tagline}</p>
      </div>
      <p className="text-ink">
        <span className="numeric text-[28px] font-[600]">${plan.price ?? 0}</span>
        <span className="text-body-13 text-ink-muted"> / month</span>
      </p>
      <ul className="flex flex-col gap-1.5 text-body-13 text-ink-secondary">
        {lines.map((l) => (
          <li key={l}>· {l}</li>
        ))}
      </ul>
      <div className="mt-auto">
        {current ? (
          <p className="text-body-13 text-ink-muted">Your plan</p>
        ) : (
          action ?? null
        )}
      </div>
    </div>
  );
}
