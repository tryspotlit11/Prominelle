import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Article, { guideMetadata } from "@/components/blog/Article";
import { GUIDES, getGuide } from "@/lib/guides";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getGuide((await params).slug);
  return p ? guideMetadata(p) : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getGuide((await params).slug);
  if (!p) notFound();
  return <Article guide={p} />;
}
