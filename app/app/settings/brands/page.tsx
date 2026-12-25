import type { Metadata } from "next";
import Link from "next/link";
import BrandEmails from "@/components/app/settings/BrandEmails";
import BrandCountries from "@/components/app/settings/BrandCountries";
import { getPlanId } from "@/lib/entitlements";
import { getPlan } from "@/lib/plans";
import { getPromptSetForDomain } from "@/lib/store";
import { trackedSet } from "@/lib/tracking";
import { SettingsCard, SettingsRow } from "@/components/app/settings/SettingsCard";
import { BTN_SECONDARY } from "@/components/app/features/ui";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { getCurrentUser } from "@/lib/auth";
import { listClients } from "@/lib/clients";

export const metadata: Metadata = { title: "Brands & emails" };

/* Settings → Brands & emails: the weekly check + email per brand (RadarKit's
   "Weekly visibility report" toggle, per brand because agencies run many),
   and the way to the full Brands page. */
export default async function BrandSettingsPage() {
  const user = await getCurrentUser();
  const clients = user ? await listClients(user.id) : [];
  const plan = getPlan(user ? await getPlanId(user.id).catch(() => "free" as const) : "free");
  const active = clients.filter((c) => c.status !== "archived");
  /* the main country is the one the brand's questions are pinned to */
  const mains = await Promise.all(
    active.map((c) => (user ? getPromptSetForDomain(c.domain, user.id).catch(() => null) : null)),
  );
  const counts = await Promise.all(active.map((c) => trackedSet(c).then((t) => t.used).catch(() => 0)));
  const cadence = plan.cadence === "daily" ? "day" : "7 days";

  return (
    <>
      <SettingsCard
        id="weekly"
        title={plan.cadence === "daily" ? "Daily check and email" : "Weekly check and email"}
        description={`Every ${cadence} we ask ChatGPT, Google AI Mode and Gemini the same questions again and email you what changed.`}
      >
        <BrandEmails
          rows={clients.map((c) => ({
            id: c.id,
            name: c.displayName || c.brandName || c.domain,
            domain: c.domain,
            tracking: c.trackingEnabled,
            lastCheck: c.lastRescanAt,
          }))}
        />
      </SettingsCard>

      <SettingsCard
        id="countries"
        title="Countries"
        description="AI names different brands in different countries. Add a country only if you sell there: we ask the same questions there too."
      >
        <BrandCountries
          rows={active.map((c, i) => ({
            id: c.id,
            name: c.displayName || c.brandName || c.domain,
            domain: c.domain,
            main: mains[i]?.find((q) => q.country)?.country ?? "global",
            extra: c.extraCountries,
            questions: counts[i],
          }))}
          budget={plan.questions}
          canAdd={plan.id !== "free"}
        />
      </SettingsCard>

      <SettingsCard id="brands" title="Brands">
        <SettingsRow
          title="Manage brands"
          description="View, add, or delete tracked brands."
          control={
            <Link href="/app/clients" className={`${BTN_SECONDARY} min-h-9 text-body-13`}>
              Open
              <ArrowRightIcon size={13} />
            </Link>
          }
        />
        <SettingsRow
          title="Check history"
          description="Every weekly check and whether it ran."
          control={
            <Link href="/app/schedule" className={`${BTN_SECONDARY} min-h-9 text-body-13`}>
              Open
              <ArrowRightIcon size={13} />
            </Link>
          }
        />
      </SettingsCard>
    </>
  );
}
