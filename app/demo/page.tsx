import type { Metadata } from "next";
import AppChrome from "@/components/app/AppChrome";
import DemoGuard from "@/components/app/overview/DemoGuard";
import OverviewReport from "@/components/app/overview/OverviewReport";
import { DEMO_CLIENT, demoBrandReport } from "@/lib/demo-report";

/* The homepage's sample dashboard, shown there in an iframe. It is the real
   signed-in Overview (same shell, same OverviewReport, same buildReport) fed
   eight weekly scans of a fictional brand, so the homepage shows exactly the
   product a customer gets. Static, refreshed daily so its dates stay recent;
   not indexed. */
export const metadata: Metadata = {
  title: "Sample dashboard",
  robots: { index: false, follow: false },
};

export const revalidate = 86400;

export default function DemoPage() {
  const report = demoBrandReport();

  return (
    <AppChrome email="you@acmeemail.com" fullName="Sample account" clients={[DEMO_CLIENT]} activeClientId={DEMO_CLIENT.id} activePath="/app">
      <OverviewReport report={report} nextPage={null} />
      <DemoGuard />
      {/* in the homepage window: no scrollbar, and no Next.js dev badge sitting on the account avatar (dev only) */}
      <style>{`.rr-embed{scrollbar-width:none}.rr-embed::-webkit-scrollbar{display:none}.rr-embed nextjs-portal{display:none}`}</style>
    </AppChrome>
  );
}
