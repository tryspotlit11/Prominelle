import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-aiclicks";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareAIclicksPage() {
  return <Article guide={guide} />;
}
