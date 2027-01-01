import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import ClosingBand from "@/components/site/ClosingBand";
import { Block } from "@/components/shortlists/parts";
import { longDate } from "@/lib/shortlists";
import { orgId } from "@/lib/org-schema";
import { siteOrigin } from "@/lib/site-url";
import { STATS_PATH, STATS_UPDATED, statGroups } from "@/lib/visibility-stats";

const groups = statGroups();
const all = groups.flatMap((g) => g.stats);
const TITLE = `AI Visibility Statistics (2026): ${all.length} Sourced Numbers`;
const DESCRIPTION = "How ChatGPT picks brands, which pages AI cites, and what it does to clicks. Every number has its original source, date and sample size.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: STATS_PATH },
  openGraph: { type: "article", siteName: "Prominelle", title: TITLE, description: DESCRIPTION, url: STATS_PATH, publishedTime: STATS_UPDATED },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const link = "text-accent underline underline-offset-4 hover:text-accent-hover";
const quiet = "underline decoration-white/25 underline-offset-4 hover:text-ink hover:decoration-white";

export default function StatisticsPage() {
  const base = siteOrigin();
  const url = `${base}${STATS_PATH}`;
  const org = { "@type": "Organization", "@id": orgId(base), name: "Prominelle", url: `${base}/about` };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "AI visibility statistics",
    description: DESCRIPTION,
    datePublished: STATS_UPDATED,
    dateModified: STATS_UPDATED,
    image: `${url}/opengraph-image`,
    author: org,
    publisher: org,
    mainEntityOfPage: url,
    citation: [...new Set(all.map((s) => (s.url.startsWith("/") ? base + s.url : s.url)))],
  };

  return (
    <>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main id="main" className="relative">
        <article className="mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-6 sm:pt-36">
          <Breadcrumbs trail={[{ label: "Research", href: "/research" }, { label: "AI visibility statistics", href: STATS_PATH }]} />
          <header className="mt-5 max-w-3xl">
            <h1 className="text-display-64">AI visibility statistics</h1>
            <p className="mt-5 max-w-[60ch] text-body-17 text-ink-secondary">
              ChatGPT rarely gives the same list of brands twice. About 38% of the pages Google’s AI Overviews cite are in its top 10
              results. And people click a result in 8% of visits with an AI summary, against 15% without one.
            </p>
            <p className="mt-5 text-body-13 text-ink-muted">
              By the <Link href="/about" className={quiet}>Prominelle team</Link>. We opened every source on{" "}
              <time dateTime={STATS_UPDATED}>{longDate(STATS_UPDATED)}</time>.
            </p>
          </header>

          <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-2">
            {[...groups.map((g) => [g.id, g.title]), ["data", "Get the data"]].map(([id, label]) => (
              <a key={id} href={`#${id}`} className="inline-flex min-h-9 items-center rounded-full border border-white/[0.1] px-4 text-body-13 text-ink-secondary transition-colors hover:border-white/25 hover:text-ink">
                {label}
              </a>
            ))}
          </nav>

          {groups.map((g) => (
            <Block key={g.id} id={g.id} title={g.title} sub={g.sub}>
              <ul>
                {g.stats.map((s) => (
                  <li key={s.text} className="grid gap-2 border-t border-white/[0.07] py-6 sm:grid-cols-[13rem_1fr] sm:gap-8">
                    <p className="numeric text-title-24 text-ink">{s.value}</p>
                    <div>
                      <p className="max-w-[62ch] text-body-17 text-ink">{s.text}</p>
                      <p className="mt-2 max-w-[62ch] text-body-15 text-ink-secondary">{s.basis}</p>
                      <p className="mt-2 text-body-13 text-ink-muted">
                        {s.url.startsWith("/") ? (
                          <Link href={s.url} className={quiet}>{s.source}, our own data</Link>
                        ) : (
                          <a href={s.url} target="_blank" rel="noopener" className={quiet}>{s.source}</a>
                        )}
                        , <time dateTime={s.date}>{longDate(s.date)}</time>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Block>
          ))}

          <Block id="next" title="What to do with these numbers">
            <ul className="max-w-[68ch] list-disc space-y-3 pl-5 text-body-15 text-ink-secondary">
              <li>Don’t trust one answer. Ask the same question several times, or <Link href="/tools/chatgpt-visibility-checker" className={link}>check your product for free</Link>.</li>
              <li>Get named on the lists AI already reads. Here is <Link href="/blog/get-on-the-pages-ai-cites" className={link}>how to get on those pages</Link>.</li>
              <li>Count mentions and links apart. They are <Link href="/blog/mentions-vs-citations" className={link}>two different things</Link>.</li>
              <li>Look at your own numbers over time with a <Link href="/chatgpt-rank-tracker" className={link}>ChatGPT rank tracker</Link>, not at an average from a study.</li>
            </ul>
          </Block>

          <Block id="data" title="Get the data" sub="Free to use and quote. Please link the original study for its number, and this page for ours.">
            <a href={`${STATS_PATH}/statistics.csv`} download className="inline-flex min-h-11 items-center rounded-[10px] border border-white/15 px-5 text-body-15 font-[500] text-ink hover:border-white/30">
              All {all.length} statistics (CSV)
            </a>
          </Block>

          <Block id="method" title="How we chose them">
            <ul className="max-w-[68ch] list-disc space-y-3 pl-5 text-body-15 text-ink-secondary">
              <li>We read each number on the page of the people who measured it, never on another list of statistics.</li>
              <li>We left out numbers with no sample size or date.</li>
              <li>Many of these studies come from companies that sell SEO or AI tools. So do we.</li>
              <li>AI search changes quickly. Look at the date before you quote an older number.</li>
            </ul>
            <p className="mt-6 text-body-15 text-ink-secondary">
              Found a mistake or a better study? <Link href="/contact" className={link}>Tell us</Link> and we will correct it here with a date.
            </p>
          </Block>
        </article>
        <ClosingBand title="What are your own numbers?" sub="Enter your website. See who AI names, and every page behind the answers. The first scan is free." inputId="domain-statistics" />
      </main>
      <Footer />
    </>
  );
}
