import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-ahrefs-brand-radar";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareAhrefsBrandRadarPage() {
  return <Article guide={guide} />;
}
