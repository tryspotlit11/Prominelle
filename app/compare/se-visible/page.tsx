import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-se-visible";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareSeVisiblePage() {
  return <Article guide={guide} />;
}
