import type { Metadata } from "next";
import Link from "next/link";
import BrandEmails from "@/components/app/settings/BrandEmails";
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

  return (
    <>
      <SettingsCard
        id="weekly"
        title="Weekly check and email"
        description="Every 7 days we check the brand again with the same questions and email you what changed."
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

      <SettingsCard id="brands" title="Brands">
        <SettingsRow
          title="Manage brands"
          description="Add a brand, rename it, pause or archive it."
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
