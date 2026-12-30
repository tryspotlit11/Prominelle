import type { Metadata } from "next";
import { Suspense } from "react";
import ScanFlow from "@/components/scan/ScanFlow";
import { getCurrentClaims } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Free AI visibility scan — Prominelle",
  /* a per-visitor flow page: nothing here for search engines */
  robots: { index: false, follow: true },
};

/* Dynamic: whether the visitor is signed in decides if the flow has an
   Account step between Confirm and Scan. */
export default async function ScanPage() {
  const claims = await getCurrentClaims();

  return (
    <Suspense fallback={null}>
      <div className="contents" data-clarity-mask="true">
        <ScanFlow signedIn={Boolean(claims?.sub)} />
      </div>
    </Suspense>
  );
}
