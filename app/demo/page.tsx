import type { Metadata } from "next";
import AppChrome from "@/components/app/AppChrome";
import DemoGuard from "@/components/app/overview/DemoGuard";
import OverviewReport from "@/components/app/overview/OverviewReport";
import { DEMO_CLIENT, DEMO_MOVES, demoBrandReport } from "@/lib/demo-report";

/* The homepage's dashboard, shown there in an iframe. It is the real
   signed-in Overview (same shell, same OverviewReport, same buildReport) fed
   two real scans of a public brand, Tally (lib/demo-report.ts), so the
   homepage shows exactly the product a customer gets. Static; not indexed. */
export const metadata: Metadata = {
  title: "Example dashboard",
  robots: { index: false, follow: false },
};

export default function DemoPage() {
  const report = demoBrandReport();

  return (
    <AppChrome email="you@company.com" fullName="Your account" clients={[DEMO_CLIENT]} activeClientId={DEMO_CLIENT.id} activePath="/app">
      <OverviewReport report={report} nextPage={null} moves={DEMO_MOVES} waiting={1} />
      <DemoGuard />
      {/* in the homepage window: no scrollbar, and no Next.js dev badge sitting on the account avatar (dev only) */}
      <style>{`.rr-embed{scrollbar-width:none}.rr-embed::-webkit-scrollbar{display:none}.rr-embed nextjs-portal{display:none}`}</style>
    </AppChrome>
  );
}
