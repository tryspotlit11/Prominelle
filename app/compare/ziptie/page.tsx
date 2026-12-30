import type { Metadata } from "next";
import Article, { guideMetadata } from "@/components/blog/Article";
import { guide } from "@/lib/guides/compare-ziptie";

export const metadata: Metadata = guideMetadata(guide);

export default function CompareZipTiePage() {
  return <Article guide={guide} />;
}
