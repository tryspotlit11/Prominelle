import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Section, { SectionHeader } from "@/components/site/Section";
import Reveal from "@/components/motion/Reveal";
import Faq, { type FaqItem } from "@/components/marketing/Faq";
import { FACTS } from "@/lib/site-data";
import CompareTable, { ExtIcon, ProductMark } from "@/components/site/pages/trust/CompareTable";
import { LAST_CHECKED, PRODUCTS, THEY_LEAD, WE_DIFFER } from "@/components/site/pages/trust/compare-data";
import { DateStamp, Mark } from "@/components/site/pages/trust/ui";

export const metadata: Metadata = {
  title: "Compare AI visibility tools — Spotlit vs Profound, Peec, Otterly, Trakkr, RadarKit",
  description:
    "Compare Spotlit with Profound, Peec, Otterly, Trakkr, and RadarKit on AI tracking and help with fixes. Competitor snapshot from October 2026.",
};

/* Fair by rule (website v2 plan, 00-synthesis.md §5): every competitor fact
   is traceable to a dated teardown file (see compare-data.ts `src`), where
   they are stronger we say so, and we never rank ourselves "best". */

const FAQ: FaqItem[] = [
  {
    q: "Does Spotlit read ChatGPT or Perplexity?",
    a: `ChatGPT, yes: every answer comes from ${FACTS.engine}. Perplexity, Gemini and Google AI are not tracked yet. The other tools on this page track several engines, and that is where they are stronger today.`,
    link: { href: "/method", label: "How every answer is made" },
  },
  {
    q: "Is Spotlit free?",
    a: `Your first scan is free, with no card. Weekly tracking is on Pro: ${FACTS.price}.`,
    link: { href: "/pricing", label: "See pricing" },
  },
  {
    q: "Where do these facts come from?",
    a: `From each tool's public website, read on ${LAST_CHECKED}. We didn't sign up for paid plans or talk to their sales teams. Otterly's pricing comes from an archived copy dated 25 Sep 2026, because its live site blocks automated visits. Prices change, so check their pricing pages before you buy.`,
  },
  {
    q: "Something here is wrong. What do I do?",
    a: "Tell us through the contact page with a link to the source. We'll check it and update this page with a new date.",
    link: { href: "/contact", label: "Contact us" },
  },
];

const HOW: string[] = [
  "Public pages only: pricing, product and FAQ pages. No sign-ups, no sales calls.",
  "Prices in US dollars per month, billed monthly, unless a cell says otherwise.",
  "Their marketing claims are reported as claims (“says it uses…”), not checked by us.",
  "Wording is ours. We don't copy their pages.",
];

export default function ComparePage() {
  const others = PRODUCTS.filter((p) => !p.us);

  return (
    <PageShell
      eyebrow="compare"
      title="Compare AI visibility tools, honestly."
      subtitle="Spotlit is built for in-house teams that want ChatGPT tracking, weekly drafts, and before-and-after measurement. Compare that workflow with five alternatives in our October 2026 snapshot."
      actions={<DateStamp label="Last checked" date={LAST_CHECKED} />}
      wide
      closingTitle="See where you stand before you pick a tool."
      closingSub={`Free scan of one website, ${FACTS.scanTime}. No card.`}
    >
      <Section id="table" index="01" label="Side by side" note={`checked ${LAST_CHECKED}`} flush>
        <SectionHeader
          title="Six tools, one table."
          aside={
            <>
              Facts from each tool&apos;s public pages. Prices are per month, billed monthly. Ticks mean the thing is offered; they
              don&apos;t mean better.
            </>
          }
        />
        <div className="mt-12">
          <CompareTable />
        </div>
        <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-body-13">
          <span className="text-ink-muted">December 2026 head-to-heads:</span>
          {[
            { href: "/compare/profound", label: "Spotlit vs Profound" },
            { href: "/compare/aiclicks", label: "Spotlit vs AIclicks" },
            { href: "/compare/llmrefs", label: "Spotlit vs LLMrefs" },
            { href: "/compare/chatgpt-business-hub", label: "ChatGPT Business Hub vs Spotlit" },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="text-accent underline underline-offset-4 hover:text-accent-hover">
              {l.label}
            </Link>
          ))}
        </p>
        <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Mark kind="yes" /> Offered
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Mark kind="partial" /> Partly, or with a catch
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Mark kind="no" /> Not offered
          </span>
        </p>
      </Section>

      <Section index="02" label="Plain trade-offs" note="what to weigh">
        <SectionHeader title="Where they lead. Where we differ." sub="The short version, without spin." />
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <TradeCard title="Where the paid tools are ahead" tone="them" items={THEY_LEAD} />
          <TradeCard title="Where Spotlit is different" tone="us" items={WE_DIFFER} />
        </div>
      </Section>

      <Section index="03" label="Sources" note="dated, linked">
        <SectionHeader
          title="Where every fact comes from."
          aside="Each tool's own pricing page, read on the date shown. Prices and trials change, so check before you buy."
        />
        <Reveal className="mt-12">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {others.map((p) => (
              <li key={p.id} className="flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                <span className="flex items-center gap-2.5">
                  <ProductMark p={p} size={22} />
                  <span className="text-body-15 font-[550] text-ink">{p.name}</span>
                </span>
                <span className="mt-3 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-faint">Read {LAST_CHECKED}</span>
                {p.sourceNote && <span className="mt-2 text-[12px] leading-[1.5] text-ink-muted">{p.sourceNote}</span>}
                {p.pricingUrl && (
                  <a
                    href={p.pricingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex items-center gap-1 pt-4 text-body-13 font-[500] text-accent hover:text-accent-hover"
                  >
                    {p.pricingUrl.replace(/^https:\/\/(www\.)?/, "")}
                    <ExtIcon />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <h3 className="text-title-24 text-ink">How we checked</h3>
          <ul className="space-y-3">
            {HOW.map((t) => (
              <li key={t} className="flex gap-3 text-body-15 text-ink-secondary">
                <span aria-hidden className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-white/30" />
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
      </Section>

      <Section index="04" label="Questions" note="about this page">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionHeader title="Fair questions." sub={<>Anything else? <Link href="/contact" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">Ask us</Link>.</>} />
          <Reveal>
            <Faq items={FAQ} schema />
          </Reveal>
        </div>
      </Section>
    </PageShell>
  );
}

function TradeCard({
  title,
  tone,
  items,
}: {
  title: string;
  tone: "them" | "us";
  items: { title: string; body: string }[];
}) {
  return (
    <Reveal
      className={`rounded-[20px] border p-6 sm:p-8 ${
        tone === "us" ? "border-accent/25 bg-gradient-to-b from-accent/[0.07] to-transparent" : "border-white/[0.08] bg-white/[0.02]"
      }`}
    >
      <h3 className={`font-mono text-[11px] uppercase tracking-[0.08em] ${tone === "us" ? "text-accent" : "text-ink-muted"}`}>{title}</h3>
      <ul className="mt-6 space-y-6">
        {items.map((it, k) => (
          <li key={it.title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
            <span className="numeric pt-0.5 font-mono text-[12px] text-ink-faint">{String(k + 1).padStart(2, "0")}</span>
            <span>
              <span className="block text-title-20 text-ink">{it.title}</span>
              <span className="mt-1.5 block text-body-15 text-ink-secondary">{it.body}</span>
            </span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
