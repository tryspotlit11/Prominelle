import type { ReactNode } from "react";
import PageHeader from "@/components/app/PageHeader";
import SettingsNav from "@/components/app/settings/SettingsNav";

/* Settings — RadarKit's shape, cut to what Prominelle has today: a short list
   of sections on the left, one topic per page on the right. Nothing that
   isn't built is shown (no Team, Developer or referral "coming soon"). */
export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" description="Your account, plan, brands, scan history and sign-in." />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
        <SettingsNav />
        <div className="flex min-w-0 max-w-3xl flex-col gap-8">{children}</div>
      </div>
    </div>
  );
}
