import type { ReactNode } from "react";
import Link from "next/link";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import ClosingBand from "@/components/site/ClosingBand";
import { longDate } from "@/lib/shortlists";
import { orgId } from "@/lib/org-schema";
import { siteOrigin } from "@/lib/site-url";

/* One frame for every page under /research: crumbs, title, answer first,
   byline with the date, page contents, then the sections. Same look as the
   December studies. */

export const textLink = "text-accent underline underline-offset-4 hover:text-accent-hover";
export const quietLink = "underline decoration-white/25 underline-offset-4 hover:text-ink hover:decoration-white";

export default function Study({
  path,
  crumb,
  title,
  lead,
  published,
  period,
  contents,
  description,
  dataset,
  closing,
  inputId,
  children,
}: {
  path: string;
  crumb: string;
  title: string;
  /** the finding itself, readable on its own */
  lead: ReactNode;
  published: string;
  /** "Answers from … to …, United States." */
  period?: string;
  contents: [id: string, label: string][];
  description: string;
  dataset?: { name: string; description: string; from: string; to: string; files: string[] };
  closing: { title: string; sub: string };
  inputId: string;
  children: ReactNode;
}) {
  const base = siteOrigin();
  const url = `${base}${path}`;
  const org = { "@type": "Organization", "@id": orgId(base), name: "Prominelle", url: `${base}/about` };
  const graph: object[] = [
    { "@type": "Article", headline: title, description, datePublished: published, dateModified: published, image: `${url}/opengraph-image`, author: org, publisher: org, mainEntityOfPage: url },
  ];
  if (dataset)
    graph.push({
      "@type": "Dataset",
      name: dataset.name,
      description: dataset.description,
      url,
      creator: org,
      temporalCoverage: `${dataset.from}/${dataset.to}`,
      isAccessibleForFree: true,
      distribution: dataset.files.map((f) => ({ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${url}/${f}` })),
    });

  return (
    <>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") }} />
      <main id="main" className="relative">
        <article className="mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-6 sm:pt-36">
          <Breadcrumbs trail={[{ label: "Research", href: "/research" }, { label: crumb, href: path }]} />
          <header className="mt-5 max-w-3xl">
            <h1 className="text-display-64">{title}</h1>
            <p className="mt-5 max-w-[60ch] text-body-17 text-ink-secondary">{lead}</p>
            <p className="mt-5 text-body-13 text-ink-muted">
              By the <Link href="/about" className={quietLink}>Prominelle team</Link>. Published{" "}
              <time dateTime={published}>{longDate(published)}</time>.{period ? ` ${period}` : ""}
            </p>
          </header>
          <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-2">
            {contents.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="inline-flex min-h-9 items-center rounded-full border border-white/[0.1] px-4 text-body-13 text-ink-secondary transition-colors hover:border-white/25 hover:text-ink">
                {label}
              </a>
            ))}
          </nav>
          {children}
        </article>
        <ClosingBand title={closing.title} sub={closing.sub} inputId={inputId} />
      </main>
      <Footer />
    </>
  );
}

/** Three headline numbers, each with a plain sentence. */
export function Findings({ items }: { items: { n: string; title: string; body: string }[] }) {
  return (
    <dl className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
      {items.map((x) => (
        <div key={x.title} className="flex flex-col bg-bg p-6 sm:p-8">
          <dt className="order-2 mt-3 text-body-17 font-[500] text-ink">{x.title}</dt>
          <dd className="numeric order-1 whitespace-nowrap text-display-48 text-ink">{x.n}</dd>
          <dd className="order-3 mt-2 text-body-15 text-ink-secondary">{x.body}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Three short advice cards. */
export function Advice({ items }: { items: [title: string, body: ReactNode][] }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
      {items.map(([t, b]) => (
        <li key={t} className="bg-bg p-6 sm:p-7">
          <h3 className="text-title-20 text-ink">{t}</h3>
          <p className="mt-2 text-body-15 text-ink-secondary">{b}</p>
        </li>
      ))}
    </ul>
  );
}

export function CsvLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} download className="inline-flex min-h-11 items-center rounded-[10px] border border-white/15 px-5 text-body-15 font-[500] text-ink hover:border-white/30">
      {children}
    </a>
  );
}

/** A labelled bar: the number is always written, the bar only helps the eye. */
export function Bar({ pct, strong = false }: { pct: number; strong?: boolean }) {
  return (
    <span className="grid grid-cols-[1fr_2.75rem] items-center gap-3">
      <span aria-hidden className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
        <span className={`block h-full rounded-full ${strong ? "bg-ink" : "bg-white/50"}`} style={{ width: `${pct}%` }} />
      </span>
      <span className="numeric text-right text-body-13 text-ink">{pct}%</span>
    </span>
  );
}
