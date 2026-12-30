import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import ClosingBand from "@/components/site/ClosingBand";
import { Block, ToolLogo } from "@/components/shortlists/parts";
import { SHORTLISTS, longDate } from "@/lib/shortlists";
import { FIRST_PICK_PATH, FIRST_PICK_PUBLISHED, firstPick } from "@/lib/shortlists/first-pick";
import { orgId } from "@/lib/org-schema";
import { siteOrigin } from "@/lib/site-url";

/* Every number is counted in lib/shortlists/first-pick.ts from the answers the
   shortlists publish. "Named first" is what we counted; it is not the same as
   "recommended most". */

const f = firstPick();
const TITLE = `Which Tool Does ChatGPT Name First? ${f.answers} Answers Compared`;
const DESCRIPTION = `We asked ChatGPT the same software questions 4 to 7 times. The tool named first changed in ${f.changed} of ${f.topics.length} categories. See each one. Free data.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: FIRST_PICK_PATH },
  openGraph: { type: "article", siteName: "Prominelle", title: TITLE, description: DESCRIPTION, url: FIRST_PICK_PATH, publishedTime: FIRST_PICK_PUBLISHED },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const link = "text-accent underline underline-offset-4 hover:text-accent-hover";
const domains = new Map(SHORTLISTS.flatMap((s) => s.brands.map((b) => [`${s.slug}|${b.name}`, b.domain] as const)));
const steady = f.topics.filter((t) => !t.changed);

const FINDINGS = [
  { n: `${f.changed} of ${f.topics.length}`, title: "categories had a different first name", body: "Same question, new chat, another tool at the top. One answer is not your position." },
  { n: `${f.onlySometimes} of ${f.tools}`, title: "tools come and go", body: "They were in some answers and missing from others to the very same question." },
  { n: `${f.ownShare}%`, title: "of named tools had their own site linked or read", body: `${f.own} of ${f.mentions} mentions. We can’t tell which came first, the name or the visit.` },
];

export default function FirstPickPage() {
  const base = siteOrigin();
  const url = `${base}${FIRST_PICK_PATH}`;
  const org = { "@type": "Organization", "@id": orgId(base), name: "Prominelle", url: `${base}/about` };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", headline: "Which tool does ChatGPT name first?", description: DESCRIPTION, datePublished: FIRST_PICK_PUBLISHED, dateModified: FIRST_PICK_PUBLISHED, image: `${url}/opengraph-image`, author: org, publisher: org, mainEntityOfPage: url },
      {
        "@type": "Dataset",
        name: "Tools ChatGPT names first, December 2026",
        description: `The first tool named in ${f.answers} ChatGPT answers to ${f.topics.length} software buying questions, collected from the United States between ${longDate(f.from)} and ${longDate(f.to)}.`,
        url,
        creator: org,
        temporalCoverage: `${f.from}/${f.to}`,
        spatialCoverage: "United States",
        isAccessibleForFree: true,
        distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${url}/first.csv` }],
      },
    ],
  };

  return (
    <>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main id="main" className="relative">
        <article className="mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-6 sm:pt-36">
          <Breadcrumbs trail={[{ label: "Research", href: "/research" }, { label: "Who ChatGPT names first", href: FIRST_PICK_PATH }]} />
          <header className="mt-5 max-w-3xl">
            <h1 className="text-display-64">Which tool does ChatGPT name first?</h1>
            <p className="mt-5 max-w-[60ch] text-body-17 text-ink-secondary">
              It can depend on the chat. We asked {f.topics.length} software questions 4 to 7 times each and wrote down the first tool in
              every answer. It changed in {f.changed} categories and stayed the same in {steady.length}.
            </p>
            <p className="mt-5 text-body-13 text-ink-muted">
              By the <Link href="/about" className="underline decoration-white/25 underline-offset-4 hover:text-ink">Prominelle team</Link>.
              Published <time dateTime={FIRST_PICK_PUBLISHED}>{longDate(FIRST_PICK_PUBLISHED)}</time>. Answers from {longDate(f.from)} to {longDate(f.to)}, United States.
            </p>
          </header>

          <dl className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
            {FINDINGS.map((x) => (
              <div key={x.title} className="flex flex-col bg-bg p-6 sm:p-8">
                <dt className="order-2 mt-3 text-body-17 font-[500] text-ink">{x.title}</dt>
                <dd className="numeric order-1 whitespace-nowrap text-display-48 text-ink">{x.n}</dd>
                <dd className="order-3 mt-2 text-body-15 text-ink-secondary">{x.body}</dd>
              </div>
            ))}
          </dl>

          <Block id="categories" title="Who came first, by category" sub="The bar is all answers to one question. Each part is a tool that was named first. The least settled categories are at the top.">
            <ul>
              {f.topics.map((t) => (
                <li key={t.slug} className="border-t border-white/[0.07] py-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-body-17 font-[500] text-ink">
                      <Link href={`/shortlists/${t.slug}#changes`} className="hover:underline hover:underline-offset-4">{t.name}</Link>
                    </h3>
                    <p className="numeric shrink-0 text-body-13 text-ink-muted">{t.answers} answers</p>
                  </div>
                  <div aria-hidden className="mt-3 flex h-2 gap-[3px]">
                    {t.firsts.map((x, i) => (
                      <span key={x.name} style={{ flexGrow: x.n }} className={`basis-0 rounded-full ${["bg-ink", "bg-white/45", "bg-white/20"][i] ?? "bg-white/10"}`} />
                    ))}
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                    {t.firsts.map((x) => (
                      <li key={x.name} className="flex items-center gap-2 text-body-15 text-ink-secondary">
                        <ToolLogo domain={domains.get(`${t.slug}|${x.name}`) ?? ""} name={x.name} size={20} />
                        {x.name} <span className="numeric text-ink-muted">{x.n}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Block>

          <Block id="use" title="What to do with this">
            <ul className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
              {[
                ["Never trust one answer", "Ask at least five times, in new chats. Count how often you appear, not where you were once."],
                ["Aim to be named at all", "The top spot moves. Being in the group every time is the stronger sign."],
                ["Pick open categories", "Where the first name keeps changing, ChatGPT has not settled on one tool. That may leave more room for you."],
              ].map(([t, b]) => (
                <li key={t} className="bg-bg p-6 sm:p-7">
                  <h3 className="text-title-20 text-ink">{t}</h3>
                  <p className="mt-2 text-body-15 text-ink-secondary">{b}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-[64ch] text-body-15 text-ink-secondary">
              Next: <Link href="/tools/chatgpt-visibility-checker#instant" className={link}>look up any product in these answers</Link>, or read{" "}
              <Link href="/blog/how-ai-picks-brands" className={link}>how AI picks brands</Link>.
            </p>
          </Block>

          <Block id="data" title="Get the data" sub="Free to use and quote. Please link to this page as the source.">
            <a href={`${FIRST_PICK_PATH}/first.csv`} download className="inline-flex min-h-11 items-center rounded-[10px] border border-white/15 px-5 text-body-15 font-[500] text-ink hover:border-white/30">
              First names by category (CSV)
            </a>
            <p className="mt-5 text-body-15 text-ink-secondary">
              Every full answer is on its <Link href="/shortlists" className={link}>ChatGPT Shortlist</Link> page.
            </p>
          </Block>

          <Block id="method" title="How we counted, and the limits">
            <ul className="max-w-[68ch] list-disc space-y-3 pl-5 text-body-15 text-ink-secondary">
              <li>We asked in the real ChatGPT app, logged out, in a new chat each time, from the United States.</li>
              <li>“Named first” is the first tool in the text. It is not always the one ChatGPT recommends most.</li>
              <li>Our sample is small: 4 to 7 answers a category, one country, 12 days. With more answers, a steady category could change too.</li>
              <li>We show what changed. We can’t say why.</li>
              <li>Prominelle sells an AI visibility tool. ChatGPT did not name us in any of these answers.</li>
            </ul>
            <p className="mt-6 text-body-15 text-ink-secondary">
              Found a mistake? <Link href="/contact" className={link}>Tell us</Link> and we will correct it here with a date.
            </p>
          </Block>
        </article>
        <ClosingBand title="How often does ChatGPT name you?" sub="Enter your website. See who AI names, and every page behind the answers. The first scan is free." inputId="domain-first-pick" />
      </main>
      <Footer />
    </>
  );
}
