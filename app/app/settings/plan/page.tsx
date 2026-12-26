import type { Metadata } from "next";
import UsageMeter from "@/components/app/UsageMeter";
import { SettingsCard, SettingsRow } from "@/components/app/settings/SettingsCard";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/components/app/features/ui";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { getCurrentUser } from "@/lib/auth";
import { agentMessagesUsed } from "@/lib/ai-usage";
import { getEntitlements, getPlanId, type Quota } from "@/lib/entitlements";
import { questionBudget } from "@/lib/tracking";
import { getPlan } from "@/lib/plans";
import { PLAN_COPY, type PlanCopy } from "@/lib/plan-copy";
import { billingEnabled, growthEnabled, polarEnvironment, syncPlanFromPolar, yearlyEnabled } from "@/lib/billing";

export const metadata: Metadata = { title: "Plan & usage" };

/* Settings → Plan & usage: your plan, the two paid plans (Pro and
   Growth), and the way to upgrade (Polar checkout)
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
        plan === "pro" || plan === "growth"
          ? { tone: "ok", text: `You're on ${getPlan(plan).name}. Thank you!` }
          : { tone: "warn", text: "Payment received. Your plan updates in a minute — refresh this page." };
    } catch (err) {
      console.error("[billing] sync after checkout failed:", err);
      notice = { tone: "warn", text: "Payment received. Your plan updates in a minute — refresh this page." };
    }
  } else if (billing === "updated" && billingEnabled()) {
    /* back from the Polar portal: the plan may have changed there. The
       internal Founder plan is set by hand, so Polar must not overwrite it. */
    try {
      if ((await getPlanId(user.id)) !== "team") await syncPlanFromPolar(user.id);
    } catch (err) {
      console.error("[billing] sync after portal failed:", err);
      notice = { tone: "warn", text: "Couldn't refresh your plan. Reload this page in a minute." };
    }
  } else if (billing === "off") {
    notice = { tone: "warn", text: "Payments aren't switched on yet." };
  } else if (billing === "error") {
    notice = { tone: "warn", text: "Couldn't open billing. Please try again in a minute." };
  }

  const [ent, questions, agentUsed] = await Promise.all([
    getEntitlements(user.id),
    questionBudget(user.id).catch(() => null),
    agentMessagesUsed(user.id).catch(() => 0),
  ]);
  const quota = (used: number, limit: number | null): Quota => ({ used, limit, remaining: limit === null ? null : Math.max(0, limit - used) });
  const current = getPlan(ent.planId);
  const resets = new Date(ent.periodEnd).toLocaleDateString("en-US", { month: "short", day: "numeric" });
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
            ent.planId === "pro" || ent.planId === "growth" ? (
              <a href="/api/billing/portal" className={`${BTN_SECONDARY} min-h-9 text-body-13`}>
                Manage billing
                <ArrowRightIcon size={13} />
              </a>
            ) : undefined
          }
        />
      </SettingsCard>

      {(ent.planId === "free" || ent.planId === "pro") && (
        <PlanOffers
          plans={PLAN_COPY.filter((p) => p.id !== ent.planId && (p.id !== "growth" || growthEnabled() || !billingEnabled()))}
          yearly={yearlyEnabled()}
          upgrade={ent.planId === "pro"}
        />
      )}

      <SettingsCard id="usage" title="Usage this month" description="Automatic checks count as scans.">
        <div className="px-5 py-2 sm:px-6">
          <UsageMeter
            entitlements={ent}
            extra={[
              ...(questions ? [{ label: "Questions", quota: quota(questions.used, questions.budget), href: "/app/prompts" }] : []),
              { label: "Ask AI messages", quota: quota(agentUsed, current.agentMessages), href: "/app/settings/plan" },
            ]}
          />
        </div>
      </SettingsCard>
    </>
  );
}

function PlanOffers({ plans, yearly, upgrade }: { plans: PlanCopy[]; yearly: boolean; upgrade: boolean }) {
  return (
    <SettingsCard id="plans" title={upgrade ? "Upgrade" : "Plans"}>
      <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
        {plans.map((p) => (
          <div key={p.id} className="flex flex-col gap-4 rounded-[14px] border border-white/[0.08] bg-white/[0.02] p-5">
            <div>
              <p className="text-body-15 font-[550] text-ink">{p.name}</p>
              <p className="text-body-13 text-ink-muted">{p.forWho}</p>
              <p className="mt-3 text-ink">
                <span className="numeric text-[30px] font-[600]">${p.monthly}</span>
                <span className="text-body-13 text-ink-muted"> / month</span>
              </p>
            </div>
            <ul className="flex flex-col gap-1.5 text-body-13 text-ink-secondary">
              {p.specs.map(({ line: l }) => (
                <li key={l}>· {l}</li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-2">
              {/* already paying: the checkout route opens the Polar portal, where month or year is picked too */}
              <a href={`/api/billing/checkout?plan=${p.id}&interval=month`} className={`${BTN_PRIMARY} min-h-9 text-body-13`}>
                {upgrade ? `Upgrade to ${p.name}` : p.cta}
              </a>
              {yearly && !upgrade && (
                <a href={`/api/billing/checkout?plan=${p.id}&interval=year`} className={`${BTN_SECONDARY} min-h-9 text-body-13`}>
                  Yearly · 2 months free
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="px-5 pb-5 text-body-13 text-ink-muted sm:px-6">{upgrade ? "Opens your billing page on Polar. Change your plan there: it replaces Pro, so you never pay for both." : "Secure checkout by Polar · Cancel any time · 14-day refund"}</p>
    </SettingsCard>
  );
}
