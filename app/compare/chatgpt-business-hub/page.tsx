import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-chatgpt-business-hub";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareBusinessHubPage() {
  return <Article guide={guide} />;
}
