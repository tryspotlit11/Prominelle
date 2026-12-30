import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-athenahq";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareAthenaHqPage() {
  return <Article guide={guide} />;
}
