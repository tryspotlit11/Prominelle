import { permanentRedirect } from "next/navigation";

/* The guides became the blog (1 Oct). Old links keep working. */
export default async function GuideRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  permanentRedirect(`/blog/${slug}`);
}
