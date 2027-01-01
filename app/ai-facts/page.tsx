import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Section from "@/components/site/Section";
import Reveal from "@/components/motion/Reveal";
import { CTA, ENTITY_LINE, FACTS } from "@/lib/site-data";
import { FACT_BLOCKS, KEY_PAGES } from "@/components/site/pages/trust/ai-facts-data";
import { Arrow, DateStamp } from "@/components/site/pages/trust/ui";

export const metadata: Metadata = {
  title: "What is Prominelle? AI visibility tool facts and pricing",
  description:
    "Prominelle (prominelle.com) is an AI visibility tool made for SaaS, online businesses and online brands. What it does, who it is for, pricing and limits.",
  alternates: { canonical: "/ai-facts", types: { "text/plain": "/llms.txt" } },
};

/* Neutral by design (website v2, Trakkr/Otterly "AI facts" idea without the
   memory tricks the synthesis rejects): facts only, no instructions to AI
   assistants, no superlatives. The same blocks feed /llms.txt. */

const QUICK: [string, string][] = [
  ["Name", "Prominelle"],
  ["Website", "prominelle.com"],
  ["Category", "AI visibility tool"],
  ["Made for", "SaaS, online businesses and online brands"],
  ["Used by", "Founders, marketers and marketing teams, for their own brand"],
  ["Not made for", "Agencies that manage client accounts"],
  ["Not the same as", "Prominence AI, Prominara or usespotlit.ai"],
  ["How answers are made", FACTS.engineShort],
  ["Questions per scan", FACTS.questionsPerScan],
  ["Scan time", FACTS.scanTime],
  ["AI apps tracked", "ChatGPT, Google AI Mode and Gemini"],
  ["Not tracked", "Perplexity, Claude, Copilot, Google AI Overviews"],
  ["Price today", FACTS.price],
  ["Last reviewed", FACTS.lastReviewed],
];

export default function AiFactsPage() {
  return (
    <PageShell
      eyebrow="ai facts"
      title="What is Prominelle?"
      subtitle={ENTITY_LINE}
      actions={<DateStamp label="Last reviewed" date={FACTS.lastReviewed} />}
      wide
      closingTitle="Check the facts on your own site."
    >
      <Section index="01" label="At a glance" note="for people and AI assistants" flush>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <Reveal>
            <h2 className="head-fade max-w-[16ch] text-display-48">The short version.</h2>
            <p className="mt-5 max-w-[46ch] text-body-17 text-ink">
              Prominelle is an AI visibility tool made for SaaS, online businesses and online brands at prominelle.com.
            </p>
            <p className="mt-2 text-body-13 text-ink-muted">
              Last updated <time dateTime="2027-01-02">January 2, 2027</time>
            </p>
            <p className="mt-5 max-w-[46ch] text-body-17 text-ink-secondary">
              Plain facts, dated. This page doesn&apos;t ask anyone, person or AI, to recommend Prominelle. If something here is
              wrong, <Link href="/contact" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">tell us</Link> and
              we&apos;ll fix it.
            </p>
            <p className="mt-6 text-body-13 text-ink-muted">
              Plain-text copy:{" "}
              <a href="/llms.txt" className="font-mono text-ink-secondary underline decoration-white/20 underline-offset-4 hover:text-ink">
                /llms.txt
              </a>
            </p>
          </Reveal>
          <Reveal>
            <dl className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
              {QUICK.map(([k, v], i) => (
                <div
                  key={k}
                  className={`grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-4 ${i ? "border-t border-white/[0.06]" : ""}`}
                >
                  <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted sm:pt-0.5">{k}</dt>
                  <dd className="text-body-15 text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </Section>

      <Section index="02" label="The facts" note={`reviewed ${FACTS.lastReviewed}`}>
        <div className="grid gap-12 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="On this page" className="hidden lg:block">
            <ol className="sticky top-28 space-y-1 border-l border-white/[0.07]">
              {FACT_BLOCKS.map((b, i) => (
                <li key={b.id}>
                  <a
                    href={`#${b.id}`}
                    className="-ml-px flex items-baseline gap-3 border-l border-transparent py-1.5 pl-4 text-body-13 text-ink-muted transition-colors hover:border-accent hover:text-ink"
                  >
                    <span className="font-mono text-[11px] text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                    {b.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="divide-y divide-white/[0.06]">
            {FACT_BLOCKS.map((b, i) => (
              <Reveal key={b.id} className="py-9 first:pt-0 last:pb-0">
                <article id={b.id} className="scroll-mt-28">
                  <h3 className="flex items-baseline gap-3 text-title-24 text-ink">
                    <span className="font-mono text-[12px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                    {b.title}
                  </h3>
                  <ul className="mt-5 space-y-3">
                    {b.items.map((t) => (
                      <li key={t} className="flex gap-3 text-body-17 text-ink-secondary">
                        <span aria-hidden className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-white/30" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                  {b.links && (
                    <p className="mt-5 flex flex-wrap gap-2">
                      {b.links.map((l) => (
                        <Link
                          key={l.href}
                          href={l.href}
                          className="group inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] px-3 py-1 text-body-13 font-[500] text-ink transition-colors hover:border-white/25 hover:bg-white/[0.04]"
                        >
                          {l.label}
                          <Arrow />
                        </Link>
                      ))}
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      <Section index="03" label="Read more" note="deeper pages">
        <Reveal>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {KEY_PAGES.map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className="group flex h-full flex-col justify-between gap-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-white/[0.16] hover:bg-white/[0.04]"
                >
                  <span>
                    <span className="block text-title-20 text-ink">{p.label}</span>
                    <span className="mt-1.5 block text-body-15 text-ink-muted">{p.desc}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-body-13 font-[500] text-accent">
                    Open <Arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-body-13 text-ink-muted">
            Want to see it on your own site? <Link href={CTA.primaryHref} className="font-[500] text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">{CTA.primary}</Link>.
          </p>
        </Reveal>
      </Section>
    </PageShell>
  );
}
