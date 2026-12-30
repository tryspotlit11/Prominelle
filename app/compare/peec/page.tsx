import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-peec";

export const metadata: Metadata = guideMetadata(guide);

export default function ComparePeecPage() {
  return <Article guide={guide} />;
}
