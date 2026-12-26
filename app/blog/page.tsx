import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import ClosingBand from "@/components/site/ClosingBand";
import Cover from "@/components/blog/Cover";
import PostCard, { Author, PostMeta } from "@/components/blog/PostCard";
import BlogArchive from "@/components/blog/BlogArchive";
import SiteIcon from "@/components/site/SiteIcon";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "AI visibility guides for SaaS teams and founders · Prominelle",
  description:
    "Research and how-tos on AI visibility: how AI picks which brands to recommend, what a visibility report really measures, and how to get listed on the pages AI cites.",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
};

/* The blog, built from what the five competitors do best:
     · Trakkr: blueprint rails, "[01] Latest / Featured", "[02] Archive" with
       topic counts, read time on every card
     · Peec: a real product visual as every post's cover, author on cards
     · Profound: dark, quiet, text-first, nothing decorative
   Static: posts are data in lib/guides. */
export default function BlogPage() {
  const featured = GUIDES.find((g) => g.featured) ?? GUIDES[0];
  const rest = GUIDES.filter((g) => g !== featured);

  return (
    <>
      <Navbar />
      <main id="main">
        {/* hero */}
        <header className="relative overflow-hidden px-5 pt-36 sm:px-6 sm:pt-44">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[600px]"
            style={{ background: "radial-gradient(55% 60% at 50% 0%, rgb(214 227 255 / 0.06), transparent 72%)" }}
          />
          <div className="rails relative px-5 pb-16 sm:px-10 sm:pb-20">
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div>
                <p className="index-label">
                  <b>[Blog]</b>
                </p>
                <h1 className="head-fade mt-5 max-w-[16ch] text-display-64">Thinking clearly about AI visibility.</h1>
                <p className="mt-6 max-w-[52ch] text-body-17 leading-[1.7] text-ink-secondary">
                  How AI decides which brands to recommend, and what to do about it. Short, honest and sourced,
                  for SaaS teams, web apps and online businesses.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link href="/blog/rss.xml" className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-white/[0.1] px-4 text-body-13 font-[500] text-ink-secondary transition-colors hover:border-white/[0.2] hover:text-ink">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" />
                    <circle cx="5" cy="19" r="1" fill="currentColor" />
                  </svg>
                  RSS feed
                </Link>
                <Link href="/docs" className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-white/[0.1] px-4 text-body-13 font-[500] text-ink-secondary transition-colors hover:border-white/[0.2] hover:text-ink">
                  <SiteIcon name="docs" size={15} />
                  Product docs
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* [01] latest */}
        {featured && (
          <section aria-labelledby="latest" className="px-5 sm:px-6">
            <div className="rails border-t border-white/[0.07]">
              <div className="flex items-center justify-between px-5 py-4 sm:px-10">
                <h2 id="latest" className="index-label">
                  <b>[01]</b> Latest
                </h2>
                <span className="index-label">/ Featured</span>
              </div>
              <Link
                href={`/blog/${featured.slug}`}
                className="group grid grid-cols-1 overflow-hidden border-y border-white/[0.07] transition-colors hover:bg-white/[0.015] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]"
              >
                {featured.cover && <Cover name={featured.cover} slug={featured.slug} size="feature" className="lg:border-r lg:border-white/[0.07]" />}
                <div className="flex flex-col p-6 sm:p-10">
                  <div className="flex items-center gap-2.5">
                    <PostMeta post={featured} />
                    <span className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[10px] font-[550] uppercase tracking-wide text-accent-ink">
                      Featured
                    </span>
                  </div>
                  <h3 className="mt-4 max-w-[20ch] text-title-32 text-ink sm:text-[1.75rem] sm:leading-[1.15] sm:tracking-[-0.02em]">
                    {featured.title}
                  </h3>
                  <p className="mt-4 max-w-[54ch] text-body-17 leading-[1.7] text-ink-secondary">{featured.excerpt}</p>
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6 lg:mt-auto">
                    <Author post={featured} large />
                    <span className="inline-flex items-center gap-2 text-body-15 font-[500] text-accent">
                      Read article
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden>
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          </section>
        )}

        {/* [02] archive */}
        <section aria-labelledby="archive" className="px-5 sm:px-6">
          <div className="rails pb-20 sm:pb-24">
            <div className="flex items-center justify-between px-5 pb-6 pt-16 sm:px-10">
              <h2 id="archive" className="index-label">
                <b>[02]</b> Archive
              </h2>
              <span className="index-label">/ All posts</span>
            </div>
            <div className="px-5 sm:px-10">
              <BlogArchive
                items={[featured, ...rest].filter(Boolean).map((p) => ({
                  slug: p.slug,
                  category: p.category,
                  card: <PostCard post={p} />,
                }))}
              />
            </div>
          </div>
        </section>

        <ClosingBand
          inputId="domain-blog"
          title="See how AI talks about your brand."
          sub="Put the blog into practice: one free scan shows which pages AI reads in your category, and whether they name you."
        />
      </main>
      <Footer />
    </>
  );
}
