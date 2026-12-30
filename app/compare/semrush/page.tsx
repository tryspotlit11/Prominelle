import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-semrush";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareSemrushPage() {
  return <Article guide={guide} />;
}
