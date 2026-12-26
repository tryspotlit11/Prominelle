import { ogSize, shortlistCard } from "@/components/shortlists/og";
import { formatDate } from "@/lib/docs/meta";
import { GUIDES, getGuide } from "@/lib/guides";

export const alt = "Prominelle blog post";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGuide((await params).slug);
  if (!g) return new Response("Not found", { status: 404 });
  return shortlistCard(g.title, [g.category], `Prominelle Blog · ${formatDate(g.updated ?? g.published)}`);
}
