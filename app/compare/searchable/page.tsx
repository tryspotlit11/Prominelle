import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-searchable";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareSearchablePage() {
  return <Article guide={guide} />;
}
