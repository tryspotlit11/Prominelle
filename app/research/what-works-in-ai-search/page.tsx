import type { Metadata } from "next";
import Link from "next/link";
import Study, { textLink } from "@/components/research/Study";
import { Block } from "@/components/shortlists/parts";
import { VERDICTS, WORKS_PATH as PATH, WORKS_PUBLISHED } from "@/lib/what-works";

const count = VERDICTS.reduce((n, v) => n + v.items.length, 0);
const TITLE = `What Works in AI Search? ${count} Tactics and the Evidence`;
const DESCRIPTION = "Lists, schema, llms.txt, Reddit, YouTube and more. What tests by Ahrefs, Peec AI, OtterlyAI, Seer, Google and our own data say about each one.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", siteName: "Prominelle", title: TITLE, description: DESCRIPTION, url: PATH, publishedTime: WORKS_PUBLISHED },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const MARK = { works: "✓", unsure: "?", no: "✕" } as const;

export default function WhatWorksPage() {
  return (
    <Study
      path={PATH}
      crumb="What works in AI search"
      title="What works in AI search, and what doesn’t"
      lead="Being named on other websites, above all on “best” lists, has the most evidence behind it. llms.txt, hidden text and mass AI pages have the least. Here is each tactic with the tests behind it."
      published={WORKS_PUBLISHED}
      period="We opened every source on that day."
      contents={[...VERDICTS.map((v) => [v.id, v.title] as [string, string]), ["method", "How we decide"]]}
      description={DESCRIPTION}
      closing={{ title: "See which pages AI uses in your market.", sub: "Enter your website. Every answer comes with the sites behind it, so you know where to start. The first scan is free." }}
      inputId="domain-what-works"
    >
      <div className="mt-12 overflow-x-auto rounded-2xl border border-white/[0.08]">
        <table className="w-full min-w-[34rem] text-left text-body-15">
          <caption className="sr-only">All tactics and our verdict</caption>
          <thead className="bg-white/[0.04] text-ink">
            <tr>{["Tactic", "Verdict", "In short"].map((h) => <th key={h} scope="col" className="px-5 py-3 font-[550]">{h}</th>)}</tr>
          </thead>
          <tbody className="text-ink-secondary">
            {VERDICTS.flatMap((v) =>
              v.items.map((t) => (
                <tr key={t.name} className="border-t border-white/[0.07]">
                  <th scope="row" className="px-5 py-3.5 font-[500] text-ink">{t.name}</th>
                  <td className="whitespace-nowrap px-5 py-3.5"><span aria-hidden className="mr-2 inline-block w-3 text-ink">{MARK[v.id]}</span>{v.title}</td>
                  <td className="px-5 py-3.5">{t.short}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>

      {VERDICTS.map((v) => (
        <Block key={v.id} id={v.id} title={v.title} sub={v.sub}>
          <ul className="flex flex-col gap-5">
            {v.items.map((t) => (
              <li key={t.name} className="rounded-2xl border border-white/[0.08] p-6 sm:p-8">
                <h3 className="text-title-20 text-ink">{t.name}</h3>
                <ul className="mt-5 flex flex-col">
                  {t.evidence.map((e) => (
                    <li key={e.who + e.found} className="grid gap-1 border-t border-white/[0.07] py-3.5 sm:grid-cols-[8rem_1fr] sm:gap-5">
                      <span className="text-body-15 font-[500] text-ink">
                        {e.href.startsWith("/") ? <Link href={e.href} className={textLink}>{e.who}</Link> : <a href={e.href} target="_blank" rel="noopener" className={textLink}>{e.who}</a>}
                      </span>
                      <span className="text-body-15 text-ink-secondary">{e.found}</span>
                    </li>
                  ))}
                </ul>
                <dl className="grid gap-x-8 gap-y-4 border-t border-white/[0.07] pt-5 sm:grid-cols-2">
                  <div><dt className="text-body-13 text-ink-muted">Keep in mind</dt><dd className="mt-1 text-body-15 text-ink-secondary">{t.but}</dd></div>
                  <div><dt className="text-body-13 text-ink-muted">What to do</dt><dd className="mt-1 text-body-15 text-ink">{t.todo}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        </Block>
      ))}

      <Block id="method" title="How we decide">
        <ul className="max-w-[68ch] list-disc space-y-3 pl-5 text-body-15 text-ink-secondary">
          <li>We read each test on the page of the people who ran it, and write down what it cannot show.</li>
          <li>When good tests disagree, we say “not clear”.</li>
          <li>Most of these tests come from companies that sell SEO or AI tools. So do we. Only the rows marked Prominelle are our own data.</li>
          <li>AI apps change often. A tactic can move to another group, and then we change the date at the top.</li>
        </ul>
        <p className="mt-6 text-body-15 text-ink-secondary">
          Ran a test of your own? <Link href="/contact" className={textLink}>Send it to us</Link>. If the method is clear we will add it, also when it proves us wrong.
        </p>
      </Block>
    </Study>
  );
}
