import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "@/components/docs/ArticleBody";
import Toc from "@/components/docs/Toc";
import Feedback from "@/components/docs/Feedback";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";
import SiteIcon from "@/components/site/SiteIcon";
import { DOCS, DOC_GROUPS, getDoc } from "@/lib/docs";
import { formatDate, readingMinutes } from "@/lib/docs/meta";

export function generateStaticParams() {
  return DOCS.map((d) => ({ slug: d.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) return {};
  return { title: `${doc.title} · Prominelle Docs`, description: doc.lead };
}

/* One docs article: breadcrumb, title and one-line lead, honest reading
   time and "checked against the app" date, a "what you'll get" box, the
   sections, related pages, feedback, then previous / next. The right rail
   holds "On this page" with reading progress. */
export default async function DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) notFound();

  const group = DOC_GROUPS.find((g) => g.id === doc.group)?.label ?? "Docs";
  const i = DOCS.findIndex((d) => d.slug === doc.slug);
  const prev = DOCS[i - 1];
  const next = DOCS[i + 1];
  const related = (doc.seeAlso ?? []).map(getDoc).filter(Boolean) as typeof DOCS;
  const toc = doc.sections.map((s) => ({ id: s.id, title: s.title }));

  return (
    <main id="main" className="px-5 pb-24 pt-8 sm:px-10 lg:pt-12">
      <div className="mx-auto grid max-w-[66rem] gap-12 xl:grid-cols-[minmax(0,46rem)_13rem] xl:justify-between">
        <article id="doc-article" className="min-w-0">
          <BreadcrumbSchema trail={[{ label: "Docs", href: "/docs" }, { label: doc.title, href: `/docs/${doc.slug}` }]} />
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-body-13 text-ink-muted">
            <Link href="/docs" className="hover:text-ink">
              Docs
            </Link>
            <span aria-hidden>›</span>
            <span>{group}</span>
          </nav>

          <h1 className="mt-4 text-display-48 text-ink">{doc.title}</h1>
          <p className="mt-4 text-[1.0625rem] leading-[1.6] text-ink-secondary">{doc.lead}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-white/[0.07] pb-6 text-body-13 text-ink-muted">
            <span className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              {readingMinutes(doc.sections, doc.lead)} min read
            </span>
            <span>Checked against the app {formatDate(doc.updated)}</span>
            {doc.appPath && (
              <Link href={doc.appPath} className="flex items-center gap-1.5 font-[500] text-accent hover:underline">
                Open in the app
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </Link>
            )}
          </div>

          {doc.achieve && doc.achieve.length > 0 && (
            <div className="mt-8 overflow-hidden rounded-2xl border border-white/[0.08]">
              <p className="border-b border-white/[0.06] bg-white/[0.025] px-5 py-3 text-body-13 font-[550] text-ink">
                What you&apos;ll get from this page
              </p>
              <ul className="grid gap-px bg-white/[0.05] sm:grid-cols-2">
                {doc.achieve.map((a, n) => (
                  <li
                    key={a}
                    className={`flex gap-3 bg-bg px-5 py-4 text-body-15 leading-[1.6] text-ink-secondary ${
                      doc.achieve!.length % 2 === 1 && n === doc.achieve!.length - 1 ? "sm:col-span-2" : ""
                    }`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="mt-1 shrink-0" aria-hidden>
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-12">
            <ArticleBody sections={doc.sections} />
          </div>

          {related.length > 0 && (
            <section aria-labelledby="see-also" className="mt-16">
              <h2 id="see-also" className="text-[11px] font-[550] uppercase tracking-[0.08em] text-ink-muted">
                See also
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/docs/${r.slug}`} className="group flex h-full gap-3 rounded-xl border border-white/[0.07] p-4 transition-colors hover:border-white/[0.14] hover:bg-white/[0.02]">
                      <SiteIcon name={r.icon} size={17} className="mt-0.5 shrink-0 text-accent" />
                      <span>
                        <span className="block text-body-15 font-[500] text-ink">{r.title}</span>
                        <span className="mt-0.5 block text-body-13 text-ink-muted">{r.lead}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-12">
            <Feedback page={doc.title} />
          </div>

          <nav aria-label="Previous and next" className="mt-6 grid gap-3 sm:grid-cols-2">
            {prev ? (
              <Link href={`/docs/${prev.slug}`} className="group rounded-xl border border-white/[0.07] p-4 transition-colors hover:border-white/[0.14]">
                <span className="text-body-13 text-ink-muted">← Previous</span>
                <span className="mt-1 block text-body-15 font-[500] text-ink">{prev.title}</span>
              </Link>
            ) : (
              <Link href="/docs" className="group rounded-xl border border-white/[0.07] p-4 transition-colors hover:border-white/[0.14]">
                <span className="text-body-13 text-ink-muted">← Back</span>
                <span className="mt-1 block text-body-15 font-[500] text-ink">Docs home</span>
              </Link>
            )}
            {next && (
              <Link href={`/docs/${next.slug}`} className="group rounded-xl border border-white/[0.07] p-4 text-right transition-colors hover:border-white/[0.14] sm:col-start-2">
                <span className="text-body-13 text-ink-muted">Next →</span>
                <span className="mt-1 block text-body-15 font-[500] text-ink">{next.title}</span>
              </Link>
            )}
          </nav>
        </article>

        <aside className="hidden xl:block">
          <div className="sticky top-24">
            <Toc items={toc} />
          </div>
        </aside>
      </div>
    </main>
  );
}
