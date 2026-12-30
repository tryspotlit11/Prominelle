import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-scrunch";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareScrunchPage() {
  return <Article guide={guide} />;
}
