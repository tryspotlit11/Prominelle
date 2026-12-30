import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-llmrefs";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareLLMrefsPage() {
  return <Article guide={guide} />;
}
