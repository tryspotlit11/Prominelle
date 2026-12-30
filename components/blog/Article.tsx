import type { Metadata } from "next";
import Link from "next/link";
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
import { stripInline } from "@/components/docs/Inline";
import { toolId } from "@/components/docs/Blocks";
import { formatDate, guideHref, readingMinutes } from "@/lib/docs/meta";
import type { Guide } from "@/lib/docs/types";
import { orgId } from "@/lib/org-schema";
import { siteOrigin } from "@/lib/site-url";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";

function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** search title and description for a guide, wherever it lives */
export function guideMetadata(p: Guide): Metadata {
  const title = p.seoTitle ?? `${p.title} · Prominelle Blog`;
  const description = p.description ?? p.excerpt;
  /* head-to-heads have no generated card, so they share their first screenshot */
  const shot = p.sections.flatMap((s) => s.blocks).find((b) => b.t === "image");
  return {
    title,
    description,
    alternates: { canonical: guideHref(p) },
    openGraph: { type: "article", title: p.title, description, publishedTime: p.published, modifiedTime: p.updated ?? p.published, ...(p.base && shot?.t === "image" ? { images: [{ url: shot.src, width: shot.w, height: shot.h, alt: shot.alt }] } : {}) },
  };
}

/* Used by /blog/[slug] and by the long head-to-heads under /compare.
   A post, after Profound's: "← Blog" with date / category on one line, a big
   title, the author, then a wide cover made from the real product. Below:
   "How we know" (every claim's source), the article with a sticky contents
   rail, share, an author note, and more posts. */
export default function Article({ guide: p }: { guide: Guide }) {
  const home = p.base === "/compare" ? { label: "Compare", href: "/compare" } : { label: "Blog", href: "/blog" };
  const href = guideHref(p);
  const url = `${siteOrigin()}${href}`;

  const minutes = readingMinutes(p.sections, p.excerpt);
  const more = [
    ...((p.related ?? []).map(getGuide).filter(Boolean) as typeof GUIDES),
    ...GUIDES.filter((g) => g.slug !== p.slug && !(p.related ?? []).includes(g.slug)),
  ].slice(0, 3);
  const toc = p.sections.map((s) => ({ id: s.id, title: s.title }));
  const blocks = p.sections.flatMap((x) => x.blocks);
  const faq = blocks.flatMap((b) => (b.t === "qa" ? b.items : []));
  const tools = blocks.flatMap((b) => (b.t === "tool" ? [b] : []));
  const shots = blocks.flatMap((b) => (b.t === "image" ? [b.src] : b.t === "tool" && b.image ? [b.image.src] : []));
  const firstShot = shots[0];
  if (p.sources) toc.push({ id: "references", title: "Sources" });
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.excerpt,
    datePublished: p.published,
    dateModified: p.updated ?? p.published,
    image: firstShot ? `${siteOrigin()}${firstShot}` : `${siteOrigin()}/blog/${p.slug}/opengraph-image`,
    author: { "@type": "Organization", "@id": orgId(siteOrigin()), name: "Prominelle", url: `${siteOrigin()}/about` },
    publisher: { "@type": "Organization", "@id": orgId(siteOrigin()), name: "Prominelle" },
    mainEntityOfPage: url,
  };

  return (
    <>
      <Navbar />
      <main id="main">
        <JsonLd data={jsonLd} />
        {faq.length > 0 && <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: stripInline(x.a) } })) }} />}
        {tools.length > 1 && <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: p.title, itemListElement: tools.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: `${url}#${toolId(x.name)}` })) }} />}
        <BreadcrumbSchema trail={[home, { label: p.title, href }]} />

        <header className="relative overflow-hidden px-5 pt-32 sm:px-6 sm:pt-40">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
            style={{ background: "radial-gradient(55% 60% at 50% 0%, rgb(214 227 255 / 0.055), transparent 72%)" }}
          />
          <div className="rails relative px-5 sm:px-10">
            <div className="flex items-center justify-between gap-4 text-body-13">
              <Link href={home.href} className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-ink">
                <span aria-hidden>←</span> {home.label}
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
              {p.verdict && (
                <section aria-label="Quick answer" className="mb-6 overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.025]">
                  <h2 className="border-b border-white/[0.07] px-5 py-3.5 text-body-15 font-[550] text-ink">Quick answer</h2>
                  <dl>
                    {p.verdict.map((v) => (
                      <div key={v.label} className="grid gap-1 border-b border-white/[0.05] px-5 py-3.5 last:border-0 sm:grid-cols-[11rem_1fr] sm:gap-5">
                        <dt className="text-body-15 font-[550] text-ink">{v.label}</dt>
                        <dd className="text-body-15 leading-[1.65] text-ink-secondary"><Inline text={v.text} /></dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              <details className="mb-6 rounded-2xl border border-white/[0.07] xl:hidden">
                <summary className="min-h-12 cursor-pointer px-5 py-3.5 text-body-15 font-[500] text-ink">On this page</summary>
                <ul className="flex flex-col px-5 pb-4">
                  {toc.map((x) => (
                    <li key={x.id}>
                      <a href={`#${x.id}`} className="block py-1.5 text-body-15 text-ink-secondary hover:text-ink">{x.title}</a>
                    </li>
                  ))}
                </ul>
              </details>

              <aside className="mb-12 rounded-2xl border border-accent/20 bg-accent/[0.05] px-5 py-4" aria-label="How we know">
                <p className="text-body-13 font-[550] text-accent">How we know</p>
                <p className="mt-1.5 text-body-15 leading-[1.7] text-ink-secondary">
                  <Inline text={p.basis} />
                </p>
              </aside>

              <ArticleBody sections={p.sections} />

              {p.sources && (
                <section aria-labelledby="references" className="mt-14">
                  <h2 id="references" className="scroll-mt-24 text-title-24 text-ink">Sources</h2>
                  <ol className="mt-5 flex list-decimal flex-col gap-2 pl-5 text-body-15 leading-[1.6] text-ink-secondary marker:text-ink-faint">
                    {p.sources.map((x) => (
                      <li key={x.href}>
                        <Inline text={`[${x.label}](${x.href})`} />
                        {x.note && <span className="text-ink-muted"> · {x.note}</span>}
                      </li>
                    ))}
                  </ol>
                  <p className="mt-4 text-body-13 text-ink-muted">
                    Found a mistake? <Link href="/contact" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">Tell us</Link> and we will correct it here with a new date.
                  </p>
                </section>
              )}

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
