import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-profound";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareProfoundPage() {
  return <Article guide={guide} />;
}
