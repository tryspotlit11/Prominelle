import type { Metadata } from "next";
import Link from "next/link";
import UsageMeter from "@/components/app/UsageMeter";
import { SettingsCard, SettingsRow } from "@/components/app/settings/SettingsCard";
import { BTN_SECONDARY } from "@/components/app/features/ui";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { getCurrentUser } from "@/lib/auth";
import { getEntitlements } from "@/lib/entitlements";
import { getPlan } from "@/lib/plans";

export const metadata: Metadata = { title: "Plan & usage" };

/* Settings → Plan & usage: which plan you're on, what you've used this
   month, and when it resets. Paid plans aren't on sale yet, so the action
   is "See plans", not a fake checkout. */
export default async function PlanSettingsPage() {
  const user = await getCurrentUser();
  const ent = user ? await getEntitlements(user.id) : null;
  if (!ent) return null;
  const plan = getPlan(ent.planId);
  const resets = new Date(ent.periodEnd).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <>
      <SettingsCard id="plan" title="Plan">
        <SettingsRow
          title={
            <span className="flex items-center gap-2">
              {plan.name}
              <span className="rounded-full border border-white/[0.1] px-2 py-px text-[11px] font-[500] text-ink-secondary">Current</span>
            </span>
          }
          description={`${plan.tagline}. Usage resets ${resets}.`}
          control={
            <Link href="/app/upgrade" className={`${BTN_SECONDARY} min-h-9 text-body-13`}>
              See plans
              <ArrowRightIcon size={13} />
            </Link>
          }
        />
      </SettingsCard>

      <SettingsCard id="usage" title="Usage this month" description="Weekly re-checks count as scans.">
        <div className="px-5 py-2 sm:px-6">
          <UsageMeter entitlements={ent} />
        </div>
      </SettingsCard>
    </>
  );
}
