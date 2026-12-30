import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/chrome/Footer";
import Navbar from "@/components/chrome/Navbar";
import Faq, { type FaqItem } from "@/components/marketing/Faq";
import ShortlistBrowser, { type BrowserItem } from "@/components/shortlists/ShortlistBrowser";
import { Block, ToolLogo } from "@/components/shortlists/parts";
import ClosingBand from "@/components/site/ClosingBand";
import { SHORTLISTS, longDate, shortlistStats, vsId } from "@/lib/shortlists";
import { siteOrigin } from "@/lib/site-url";

const stats = shortlistStats();
const year = stats.latest.slice(0, 4);
const TITLE = `Best SaaS and AI Tools (${year}), According to ChatGPT`;
const DESCRIPTION = `Which software does ChatGPT recommend? See its picks for ${stats.topics} categories, from CRM to AI tools, based on ${stats.answers} real answers. Free, no signup.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/shortlists" },
  openGraph: { type: "website", siteName: "Prominelle", title: TITLE, description: DESCRIPTION, url: "/shortlists" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const GROUPS = ["AI tools", "Sales & support", "Marketing", "Product", "Run the business"].filter((g) =>
  SHORTLISTS.some((s) => s.guide.group === g),
);

/* shown group by group, in the order of the filter */
const ORDERED = GROUPS.flatMap((g) => SHORTLISTS.filter((s) => s.guide.group === g));

const ITEMS: BrowserItem[] = ORDERED.map((s) => ({
  slug: s.slug,
  title: s.guide.h1,
  group: s.guide.group,
  answers: s.runs.length,
  top: s.brands.slice(0, 4).map(({ name, domain }) => ({ name, domain })),
  toolCount: s.brands.length,
  words: `${s.guide.keywords} ${s.brands.map((b) => b.name).join(" ")}`,
}));

const FAQ: FaqItem[] = [
  {
    q: "Does ChatGPT recommend the same tools every time?",
    a: `Mostly at the top, less so further down. When we repeated each question, ${stats.topThreeSteady}% of the three most-named tools appeared in every answer. Across all tools it was ${stats.steady}%.`,
  },
  {
    q: "How do you collect these answers?",
    a: "We ask each question several times in the real ChatGPT app, from the United States, logged out, in a new chat each time. Then we count which tools each answer offers. You can read every answer on its page.",
    link: { href: "/method", label: "Read the full method" },
  },
  {
    q: "Can a company pay to be on a list?",
    a: "No. The lists only show what ChatGPT answered. Prominelle (prominelle.com) makes an AI visibility tool, and ChatGPT did not name us in our own category either.",
  },
  {
    q: "Is the first tool on a list the best one?",
    a: "Not always. ChatGPT changes the order between answers, so we show how often it names a tool instead of a rank. Use the “Which one fits you?” part of each page to match a tool to your situation.",
  },
];

export default function ShortlistsHub() {
  const base = siteOrigin();
  const compares = ORDERED.flatMap((s) =>
    s.guide.vs.slice(0, 2).map((v) => ({
      ...v,
      href: `/shortlists/${s.slug}#${vsId(v.a, v.b)}`,
      da: s.guide.tools[v.a][0],
      db: s.guide.tools[v.b][0],
    })),
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    description: DESCRIPTION,
    url: `${base}/shortlists`,
    dateModified: stats.latest,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: ORDERED.length,
      itemListElement: ORDERED.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.guide.h1, url: `${base}/shortlists/${s.slug}` })),
    },
  };

  return (
    <>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main id="main" className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px]"
          style={{ background: "radial-gradient(55% 60% at 50% 0%, rgb(214 227 255 / 0.07), transparent 72%)" }}
        />
        <div className="relative mx-auto max-w-6xl px-5 pb-24 pt-32 sm:px-6 sm:pt-40">
          <header className="mx-auto mb-9 max-w-3xl text-center">
            <h1 className="text-display-72">The best SaaS and AI tools, according to ChatGPT</h1>
            <p className="mx-auto mt-5 max-w-[52ch] text-body-17 text-ink-secondary">
              We asked ChatGPT what buyers ask, {stats.answers} times across {stats.topics} categories. Find yours and see which tools
              it recommends, and for whom.
            </p>
          </header>

          <ShortlistBrowser items={ITEMS} groups={GROUPS} />
          <p className="mt-6 text-center text-body-13 text-ink-muted">
            Latest answers <time dateTime={stats.latest}>{longDate(stats.latest)}</time>. No brand pays to be listed.
          </p>

          <Block id="compare" title="Popular comparisons" sub="Stuck between two tools? See when ChatGPT points to each one.">
            <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {compares.map((c) => (
                <li key={c.href} className="border-b border-white/[0.07]">
                  <Link href={c.href} className="flex min-h-14 items-center gap-3 text-body-15 text-ink-secondary transition-colors hover:text-ink">
                    <span className="flex shrink-0 -space-x-1">
                      <ToolLogo domain={c.da} name={c.a} size={22} />
                      <ToolLogo domain={c.db} name={c.b} size={22} />
                    </span>
                    <span className="min-w-0">{c.a} vs {c.b}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Block>

          <Block id="patterns" title={`What ${stats.answers} ChatGPT answers show`}>
            <dl className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
              {[
                [`${stats.perAnswer}`, "tools in a typical answer. Google shows pages of links; ChatGPT gives a short list."],
                [`${stats.topThreeSteady}%`, "of the three most-named tools showed up in every answer to their question."],
                [`${stats.steady}%`, "of all tools did. The rest come and go from one answer to the next."],
              ].map(([n, t]) => (
                <div key={t} className="flex flex-col bg-bg p-6 sm:p-8">
                  <dt className="order-2 mt-3 text-body-15 text-ink-secondary">{t}</dt>
                  <dd className="numeric text-display-64 text-ink">{n}</dd>
                </div>
              ))}
            </dl>
          </Block>

          <p className="mt-8 text-body-17 text-ink-secondary">
            Where do these picks come from?{" "}
            <Link href="/research/chatgpt-software-picks" className="text-accent underline underline-offset-4 hover:text-accent-hover">
              See which sites ChatGPT used
            </Link>
            {" "}and{" "}
            <Link href="/research/chatgpt-first-pick" className="text-accent underline underline-offset-4 hover:text-accent-hover">
              who it names first
            </Link>
            , with the data to download.
          </p>

          <Block id="faq" title="Questions people ask">
            <div className="max-w-3xl"><Faq items={FAQ} schema /></div>
          </Block>
        </div>
        <ClosingBand
          title="Does ChatGPT recommend your product?"
          sub="Enter your website to see whether ChatGPT names you, who it names instead, and which pages it reads. The first scan is free."
          inputId="domain-shortlists"
        />
      </main>
      <Footer />
    </>
  );
}
