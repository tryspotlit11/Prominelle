import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-rankscale";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareRankscalePage() {
  return <Article guide={guide} />;
}
