import type { Metadata } from "next";
import ReportView from "@/components/report/ReportView";
import { getCurrentClaims, getCurrentProfile } from "@/lib/auth";
import { DEMO_SCAN } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Sample AI Visibility Report — ReachRadar",
  description:
    "A complete ReachRadar report for a fictional brand: the source list, the gaps, the fan-out map, and the full transcript.",
};

export default async function DemoReportPage() {
  const claims = await getCurrentClaims();
  const viewer = claims?.sub ? await getCurrentProfile() : null;

  return (
    <ReportView
      data={DEMO_SCAN}
      isDemo
      isAuthenticated={Boolean(claims?.sub)}
      profileName={viewer?.profile?.full_name ?? null}
      email={viewer?.user.email ?? null}
    />
  );
}
