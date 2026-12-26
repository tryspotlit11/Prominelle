import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import ClosingBand from "@/components/site/ClosingBand";
import { Block } from "@/components/shortlists/parts";
import { longDate } from "@/lib/shortlists";
import { STUDY_PATH, STUDY_PUBLISHED, study } from "@/lib/shortlists/study";
import { orgId } from "@/lib/org-schema";
import { siteOrigin } from "@/lib/site-url";

/* The first study built from our own saved answers (26 Dec 2026). Every
   number is counted in lib/shortlists/study.ts from the same files the
   shortlists use. We say what we saw, never why ChatGPT did it. */

const s = study();
const TITLE = `Which Sites Does ChatGPT Use to Recommend Software? ${s.answers} Answers Checked`;
const DESCRIPTION = `We saved ${s.answers} ChatGPT software answers. ${s.fresh} of ${s.dated} source sites we could date were registered in 2026. Reddit, G2 and Capterra: 0. Free data.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: STUDY_PATH },
  openGraph: { type: "article", siteName: "Prominelle", title: TITLE, description: DESCRIPTION, url: STUDY_PATH, publishedTime: STUDY_PUBLISHED },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const link = "text-accent underline underline-offset-4 hover:text-accent-hover";

const FINDINGS = [
  {
    n: `${s.freshShare}%`,
    title: "of the sites were registered in 2026",
    body: `${s.fresh} of the ${s.dated} sites with a public registration date. ${s.freshAnswers} of the ${s.answersWithPages} answers with sources used at least one of them. One, serplark.com, was registered on November 25 and was a source in four categories by December 25.`,
  },
  {
    n: "0",
    title: "answers used Reddit, G2 or Capterra",
    body: "Trustpilot and YouTube did not appear either. We looked at every source and every link inside the answers.",
  },
  {
    n: `${s.toolOverlap}% vs ${s.pageOverlap}%`,
    title: "tools stay, sources change",
    body: `Ask the same question twice and about ${s.toolOverlap}% of the tools match. Only ${s.pageOverlap}% of the source pages do.`,
  },
];

export default function StudyPage() {
  const base = siteOrigin();
  const url = `${base}${STUDY_PATH}`;
  const org = { "@type": "Organization", "@id": orgId(base), name: "Prominelle", url: `${base}/about` };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: "Which sites does ChatGPT use to recommend software?",
        description: DESCRIPTION,
        datePublished: STUDY_PUBLISHED,
        dateModified: STUDY_PUBLISHED,
        image: `${url}/opengraph-image`,
        author: org,
        publisher: org,
        mainEntityOfPage: url,
      },
      {
        "@type": "Dataset",
        name: "ChatGPT software recommendations and sources, December 2026",
        description: `Tools named and pages used as sources in ${s.answers} ChatGPT answers to ${s.topics.length} software buying questions, collected from the United States between ${longDate(s.from)} and ${longDate(s.to)}.`,
        url,
        creator: org,
        temporalCoverage: `${s.from}/${s.to}`,
        spatialCoverage: "United States",
        isAccessibleForFree: true,
        distribution: ["tools", "sources"].map((k) => ({ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${url}/${k}.csv` })),
      },
    ],
  };

  return (
    <>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main id="main" className="relative">
        <article className="mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-6 sm:pt-36">
          <Breadcrumbs trail={[{ label: "Research", href: "/research" }, { label: "Sites ChatGPT cites", href: STUDY_PATH }]} />
          <header className="mt-5 max-w-3xl">
            <h1 className="text-display-64">Which sites does ChatGPT use to recommend software?</h1>
            <p className="mt-5 max-w-[60ch] text-body-17 text-ink-secondary">
              Often, very new ones. We asked ChatGPT {s.topics.length} software buying questions, saved {s.answers} answers and looked
              at every page they used. Four in ten of the sites we could date were registered in 2026.
            </p>
            <p className="mt-5 text-body-13 text-ink-muted">
              By the <Link href="/about" className="underline decoration-white/25 underline-offset-4 hover:text-ink">Prominelle team</Link>.
              Published <time dateTime={STUDY_PUBLISHED}>{longDate(STUDY_PUBLISHED)}</time>. Answers from {longDate(s.from)} to {longDate(s.to)}, United States.
            </p>
          </header>

          <dl className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
            {FINDINGS.map((f) => (
              <div key={f.title} className="flex flex-col bg-bg p-6 sm:p-8">
                <dt className="order-2 mt-3 text-body-17 font-[500] text-ink">{f.title}</dt>
                <dd className="numeric order-1 whitespace-nowrap text-display-48 text-ink">{f.n}</dd>
                <dd className="order-3 mt-2 text-body-15 text-ink-secondary">{f.body}</dd>
              </div>
            ))}
          </dl>

          <Block
            id="sites"
            title="The sites ChatGPT used in more than one category"
            sub={`The ${s.answers} answers used ${s.pages} pages on ${s.sites.length} sites. ${s.sites.filter((x) => x.topics === 1).length} of those sites appeared for one category only.`}
          >
            <Table
              head={["Site", "Categories", "Answers", "Registered"]}
              rows={s.sites
                .filter((x) => x.topics > 1)
                .map((x) => [x.domain, x.topics, x.answers, x.registered ? x.registered.slice(0, 4) : "Not public"])}
            />
          </Block>

          <Block
            id="tools"
            title="ChatGPT changes its sources more than its picks"
            sub="For each question we compared every pair of answers. 100% means two answers matched fully."
          >
            <Table
              head={["Category", "Answers", "Tools that match", "Pages that match"]}
              rows={s.topics.map((t) => [
                <Link key={t.slug} href={`/shortlists/${t.slug}`} className="underline decoration-white/25 underline-offset-4 hover:text-ink">{t.name}</Link>,
                t.answers,
                `${t.toolOverlap}%`,
                `${t.pageOverlap}%`,
              ])}
            />
            <p className="mt-5 max-w-[64ch] text-body-15 text-ink-secondary">
              The tools hardly move when the sources do. One reading is that ChatGPT already knows the well-known tools and looks for pages
              that fit. Our data can&apos;t prove that.
            </p>
          </Block>

          <Block id="use" title="What this means if you sell software">
            <ul className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
              {[
                ["Small lists count", `${s.listPages} of the ${s.pages} pages have “best” or “top” in the title. A new, small list can be a source, so don't pitch only the famous ones.`],
                ["Check your own question", "The sites differ by category. Look at the pages used for the exact question your buyers ask."],
                ["Ask more than once", "One answer shows only part of the sources. Repeat the question before you decide where to get listed."],
              ].map(([t, b]) => (
                <li key={t} className="bg-bg p-6 sm:p-7">
                  <h3 className="text-title-20 text-ink">{t}</h3>
                  <p className="mt-2 text-body-15 text-ink-secondary">{b}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-[64ch] text-body-15 text-ink-secondary">
              Next: <Link href="/blog/get-on-the-pages-ai-cites" className={link}>how to get on the pages AI cites</Link>, or{" "}
              <Link href="/tools/chatgpt-visibility-checker" className={link}>check the sources for your own product</Link>.
            </p>
          </Block>

          <Block id="data" title="Get the data" sub="Free to use and quote. Please link to this page as the source.">
            <div className="flex flex-wrap gap-3">
              {[
                ["tools", "Tools named (CSV)"],
                ["sources", "Pages used (CSV)"],
              ].map(([k, label]) => (
                <a key={k} href={`${STUDY_PATH}/${k}.csv`} download className="inline-flex min-h-11 items-center rounded-[10px] border border-white/15 px-5 text-body-15 font-[500] text-ink hover:border-white/30">
                  {label}
                </a>
              ))}
            </div>
            <p className="mt-5 text-body-15 text-ink-secondary">
              Every full answer is on its <Link href="/shortlists" className={link}>ChatGPT Shortlist</Link> page.
            </p>
          </Block>

          <Block id="method" title="How we counted, and the limits">
            <ul className="max-w-[68ch] list-disc space-y-3 pl-5 text-body-15 text-ink-secondary">
              <li>We asked each question 4 to 7 times in the real ChatGPT app, logged out, in a new chat each time, from the United States.</li>
              <li>Sources are the pages ChatGPT showed. When it showed none, we used the pages its search read. {s.answersWithPages} of {s.answers} answers had at least one.</li>
              <li>We left out links to the recommended tools&apos; own websites, because those are the picks and not the evidence.</li>
              <li>Registration dates come from the official domain registries, read on December 26, 2026. {s.sites.length - s.dated} sites have no public date there. An old name that lapsed and was bought again shows its new date.</li>
              <li>This is a small sample: {s.topics.length} questions, one country, ten days. It does not show that a new site gets cited because it is new, and results may differ for logged-in users and other topics.</li>
              <li>Prominelle sells an AI visibility tool. ChatGPT did not name us in any of these answers.</li>
            </ul>
            <p className="mt-6 text-body-15 text-ink-secondary">
              Found a mistake? <Link href="/contact" className={link}>Tell us</Link> and we will correct it here with a date.
            </p>
          </Block>
        </article>
        <ClosingBand
          title="Which sites does ChatGPT use for your category?"
          sub="Enter your website. See who AI names, and every page behind the answers. The first scan is free."
          inputId="domain-study"
        />
      </main>
      <Footer />
    </>
  );
}

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
      <table className="w-full text-left text-[13px] sm:text-body-15">
        <thead className="bg-white/[0.04] text-ink">
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" className={`px-3 py-3 align-bottom font-[550] sm:px-5 ${i ? "text-right" : ""}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, k) => (
            <tr key={k} className="border-t border-white/[0.07]">
              {r.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="break-words px-3 py-3 font-[500] text-ink sm:px-5">{c}</th>
                ) : (
                  <td key={i} className="numeric px-3 py-3 text-right text-ink-secondary sm:px-5">{c}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
