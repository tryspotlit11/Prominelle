import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-otterly";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareOtterlyPage() {
  return <Article guide={guide} />;
}
