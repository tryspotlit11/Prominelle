import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import ClosingBand from "@/components/site/ClosingBand";
import ArticleBody from "@/components/docs/ArticleBody";
import Toc from "@/components/docs/Toc";
import Inline from "@/components/docs/Inline";
import Cover from "@/components/blog/Cover";
import PostCard, { Author } from "@/components/blog/PostCard";
import ShareBar from "@/components/blog/ShareBar";
import { GUIDES, getGuide } from "@/lib/guides";
import { formatDate, readingMinutes } from "@/lib/docs/meta";
import { orgId } from "@/lib/org-schema";
import { siteOrigin } from "@/lib/site-url";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getGuide(slug);
  if (!p) return {};
  return {
    title: `${p.title} · Prominelle Blog`,
    description: p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: "article", title: p.title, description: p.excerpt, publishedTime: p.published, modifiedTime: p.updated ?? p.published },
  };
}

/* A post, after Profound's: "← Blog" with date / category on one line, a big
   title, the author, then a wide cover made from the real product. Below:
   "How we know" (every claim's source), the article with a sticky contents
   rail, share, an author note, and more posts. */
export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getGuide(slug);
  if (!p) notFound();

  const minutes = readingMinutes(p.sections, p.excerpt);
  const more = [
    ...((p.related ?? []).map(getGuide).filter(Boolean) as typeof GUIDES),
    ...GUIDES.filter((g) => g.slug !== p.slug && !(p.related ?? []).includes(g.slug)),
  ].slice(0, 3);
  const toc = p.sections.map((s) => ({ id: s.id, title: s.title }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.excerpt,
    datePublished: p.published,
    dateModified: p.updated ?? p.published,
    image: `${siteOrigin()}/blog/${p.slug}/opengraph-image`,
    author: { "@type": "Organization", "@id": orgId(siteOrigin()), name: "Prominelle", url: `${siteOrigin()}/about` },
    publisher: { "@type": "Organization", "@id": orgId(siteOrigin()), name: "Prominelle" },
    mainEntityOfPage: `${siteOrigin()}/blog/${p.slug}`,
  };

  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <BreadcrumbSchema trail={[{ label: "Blog", href: "/blog" }, { label: p.title, href: `/blog/${p.slug}` }]} />

        <header className="relative overflow-hidden px-5 pt-32 sm:px-6 sm:pt-40">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
            style={{ background: "radial-gradient(55% 60% at 50% 0%, rgb(214 227 255 / 0.055), transparent 72%)" }}
          />
          <div className="rails relative px-5 sm:px-10">
            <div className="flex items-center justify-between gap-4 text-body-13">
              <Link href="/blog" className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-ink">
                <span aria-hidden>←</span> Blog
              </Link>
              <span className="text-ink-muted">
                <time dateTime={p.published}>{formatDate(p.published)}</time>{" "}
                <span aria-hidden className="text-ink-faint">/</span> <span className="text-ink">{p.category}</span>
              </span>
            </div>
            <h1 className="head-fade mt-8 max-w-[22ch] text-display-64">{p.title}</h1>
            <p className="mt-6 max-w-[62ch] text-[1.0625rem] leading-[1.65] text-ink-secondary">{p.excerpt}</p>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-5 pb-10">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Author post={p} large />
                <span className="text-body-13 text-ink-muted">{minutes} min read</span>
                {p.updated && (
                  <span className="text-body-13 text-ink-muted">
                    Updated <time dateTime={p.updated}>{formatDate(p.updated)}</time>
                  </span>
                )}
              </div>
              <ShareBar title={p.title} />
            </div>
          </div>
        </header>

        {p.cover && (
          <div className="px-5 sm:px-6">
            <div className="rails">
              <Cover name={p.cover} slug={p.slug} size="hero" className="rounded-[24px] border border-white/[0.07]" />
            </div>
          </div>
        )}

        <div className="px-5 pt-14 sm:px-6 sm:pt-20">
          <div className="mx-auto grid max-w-[66rem] gap-12 xl:grid-cols-[minmax(0,44rem)_13rem] xl:justify-between">
            <article id="doc-article" className="min-w-0">
              <aside className="mb-12 rounded-2xl border border-accent/20 bg-accent/[0.05] px-5 py-4" aria-label="How we know">
                <p className="text-body-13 font-[550] text-accent">How we know</p>
                <p className="mt-1.5 text-body-15 leading-[1.7] text-ink-secondary">
                  <Inline text={p.basis} />
                </p>
              </aside>

              <ArticleBody sections={p.sections} />

              <div className="mt-14 flex flex-col gap-6 border-t border-white/[0.07] pt-8 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-body-15 text-ink-secondary">Found this useful? Share it with your team.</p>
                <ShareBar title={p.title} />
              </div>

              <div className="mt-8 flex gap-4 rounded-2xl border border-white/[0.07] p-5 sm:p-6">
                <Author post={p} large />
                <p className="max-w-[44ch] border-l border-white/[0.07] pl-4 text-body-13 leading-[1.6] text-ink-muted">
                  We build Prominelle and write these from how our own scans work, with every outside fact linked
                  to its source. <Link href="/about" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">Who we are</Link>
                  {" · "}
                  <Link href="/method" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">How we collect answers</Link>
                </p>
              </div>
            </article>
            <aside className="hidden xl:block">
              <div className="sticky top-28">
                <Toc items={toc} />
              </div>
            </aside>
          </div>
        </div>

        {more.length > 0 && (
          <section aria-labelledby="more" className="mt-24 px-5 sm:px-6">
            <div className="rails px-5 sm:px-10">
              <div className="flex items-end justify-between gap-4">
                <h2 id="more" className="text-title-24 text-ink">More from the blog</h2>
                <Link href="/blog" className="text-body-13 font-[500] text-ink-muted hover:text-ink">
                  All posts →
                </Link>
              </div>
              <ul className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {more.map((g) => (
                  <li key={g.slug}>
                    <PostCard post={g} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <div className="mt-20 sm:mt-24"><ClosingBand inputId={`domain-${p.slug}`} /></div>
      </main>
      <Footer />
    </>
  );
}
