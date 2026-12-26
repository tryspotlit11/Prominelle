import { ogSize, shortlistCard } from "@/components/shortlists/og";
import { SHORTLISTS, getShortlist } from "@/lib/shortlists";

export const alt = "The tools ChatGPT names most often";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return SHORTLISTS.map((s) => ({ slug: s.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const s = getShortlist((await params).slug);
  if (!s) return new Response("Not found", { status: 404 });
  return shortlistCard(`${s.guide.h1}, according to ChatGPT`, s.brands.slice(0, 4).map((b) => b.name), `From ${s.runs.length} real ChatGPT answers`);
}
