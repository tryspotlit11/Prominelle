import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-hubspot-aeo";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareHubspotAeoPage() {
  return <Article guide={guide} />;
}
