import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Section, { SectionHeader } from "@/components/site/Section";
import Reveal from "@/components/motion/Reveal";
import Faq, { type FaqItem } from "@/components/marketing/Faq";
import Favicon from "@/components/home/Favicon";
import MoreList from "@/components/site/MoreList";
import { FACTS } from "@/lib/site-data";
import CompareTable, { ExtIcon, ProductMark } from "@/components/site/pages/trust/CompareTable";
import { LAST_CHECKED, PRODUCTS, THEY_LEAD, WE_DIFFER } from "@/components/site/pages/trust/compare-data";
import { DateStamp, Mark } from "@/components/site/pages/trust/ui";

export const metadata: Metadata = {
  title: "Compare AI Visibility Tools: Prices and Limits (Dec 2026)",
  description:
    "Every AI visibility comparison and alternatives page in one place: Peec, Otterly, Profound, Semrush and more. Real prices and limits.",
  alternates: { canonical: "/compare" },
};

/* Fair by rule (website v2 plan, 00-synthesis.md §5): every competitor fact
   is traceable to a dated teardown file (see compare-data.ts `src`), where
   they are stronger we say so, and we never rank ourselves "best". */

const FAQ: FaqItem[] = [
  {
    q: "Which AI apps does Prominelle read?",
    a: `ChatGPT, Google AI Mode and Gemini: every answer comes from ${FACTS.engine}. Perplexity, Claude and Copilot are not tracked yet; some tools on this page cover them.`,
    link: { href: "/method", label: "How every answer is made" },
  },
  {
    q: "Is Prominelle free?",
    a: `Your first scan is free, with no card. Weekly tracking is on Pro: ${FACTS.price}.`,
    link: { href: "/pricing", label: "See pricing" },
  },
  {
    q: "Where do these facts come from?",
    a: `From each tool's public website, read on ${LAST_CHECKED}. We didn't sign up for paid plans or talk to their sales teams. The “Value before sign-up” row is from 1 October 2026. Prices change, so check their pricing pages before you buy.`,
  },
  {
    q: "Something here is wrong. What do I do?",
    a: "Tell us through the contact page with a link to the source. We'll check it and update this page with a new date.",
    link: { href: "/contact", label: "Contact us" },
  },
];

const ONE_ON_ONE = [
  { href: "/compare/peec", label: "Prominelle vs Peec AI", domain: "peec.ai" },
  { href: "/compare/otterly", label: "Prominelle vs OtterlyAI", domain: "otterly.ai" },
  { href: "/compare/profound", label: "Prominelle vs Profound", domain: "tryprofound.com" },
  { href: "/compare/semrush", label: "Prominelle vs Semrush", domain: "semrush.com" },
  { href: "/compare/ahrefs-brand-radar", label: "Prominelle vs Ahrefs Brand Radar", domain: "ahrefs.com" },
  { href: "/compare/searchable", label: "Prominelle vs Searchable", domain: "searchable.com" },
  { href: "/compare/aiclicks", label: "Prominelle vs AIclicks", domain: "aiclicks.io" },
  { href: "/compare/llmrefs", label: "Prominelle vs LLMrefs", domain: "llmrefs.com" },
  { href: "/compare/hubspot-aeo", label: "Prominelle vs HubSpot AEO", domain: "hubspot.com" },
  { href: "/compare/scrunch", label: "Prominelle vs Scrunch", domain: "scrunch.com" },
  { href: "/compare/athenahq", label: "Prominelle vs AthenaHQ", domain: "athenahq.ai" },
  { href: "/compare/rankscale", label: "Prominelle vs Rankscale", domain: "rankscale.ai" },
  { href: "/compare/ziptie", label: "Prominelle vs ZipTie", domain: "ziptie.ai" },
  { href: "/compare/se-visible", label: "Prominelle vs SE Visible", domain: "seranking.com" },
  { href: "/compare/chatgpt-business-hub", label: "ChatGPT Business Hub vs Prominelle", domain: "openai.com" },
  { href: "/blog/peec-vs-otterly-vs-profound", label: "Peec vs Otterly vs Profound", domain: "peec.ai" },
];

const ALTERNATIVES = [
  { href: "/blog/peec-alternatives", label: "Peec AI alternatives", domain: "peec.ai" },
  { href: "/blog/otterly-ai-alternatives", label: "OtterlyAI alternatives", domain: "otterly.ai" },
  { href: "/blog/profound-alternatives", label: "Profound alternatives", domain: "tryprofound.com" },
  { href: "/blog/semrush-ai-toolkit-alternatives", label: "Semrush AI Toolkit alternatives", domain: "semrush.com" },
  { href: "/blog/ahrefs-brand-radar-alternatives", label: "Ahrefs Brand Radar alternatives", domain: "ahrefs.com" },
  { href: "/blog/scrunch-alternatives", label: "Scrunch alternatives", domain: "scrunch.com" },
  { href: "/blog/searchable-alternatives", label: "Searchable alternatives", domain: "searchable.com" },
];

const BUYER_GUIDES = [
  { href: "/blog/ai-visibility-tool-pricing", label: "What AI visibility tools cost" },
  { href: "/blog/affordable-ai-visibility-tools", label: "Affordable AI visibility tools" },
  { href: "/blog/ai-visibility-tools-for-small-businesses", label: "Tools for small businesses" },
  { href: "/blog/ai-visibility-tools-that-give-fixes", label: "Tools that give you the fixes" },
  { href: "/blog/profound-pricing", label: "Profound pricing" },
  { href: "/blog/track-gemini-and-perplexity-mentions", label: "Tools that track Gemini and Perplexity" },
];

/* One row in a list of pages: big enough to tap, logo where there is one. */
function PageRow({ href, label, domain }: { href: string; label: string; domain?: string }) {
  return (
    <Link href={href} className="flex min-h-14 items-center gap-3 text-body-15 text-ink-secondary transition-colors hover:text-ink">
      {domain && <Favicon domain={domain} size={22} />}
      <span className="min-w-0">{label}</span>
    </Link>
  );
}

const HOW: string[] = [
  "Public pages only: pricing, product and FAQ pages. No sign-ups, no sales calls.",
  "Prices per month, billed monthly, in the currency each page showed us.",
  "Their marketing claims are reported as claims (“says it uses…”), not checked by us.",
  "Wording is ours. We don't copy their pages.",
];

export default function ComparePage() {
  const others = PRODUCTS.filter((p) => !p.us);

  return (
    <PageShell
      eyebrow="compare"
      title="Compare AI visibility tools, honestly."
      subtitle="Prominelle is made for SaaS, online businesses and online brands that want drafts for what to fix, and proof it worked. Compare that workflow with five alternatives. Prices were checked on December 30, 2026."
      actions={<DateStamp label="Last checked" date={LAST_CHECKED} />}
      wide
      closingTitle="See where you stand before you pick a tool."
      closingSub={`Free scan of one website, ${FACTS.scanTime}. No card.`}
    >
      <Section id="all" index="01" label="All pages" note="every comparison and alternative" flush>
        <SectionHeader title="Find the tool you are looking at." sub="Every comparison and alternatives page we have, in one place." />
        <div className="mt-12 grid gap-x-12 gap-y-14 lg:grid-cols-2">
          <div id="head-to-heads" className="scroll-mt-28">
            <h3 className="text-title-24 text-ink">One against one</h3>
            <p className="mt-2 text-body-15 text-ink-secondary">With screenshots, real monthly costs, and where the other tool is the better buy.</p>
            <div className="mt-5">
              <MoreList first={7} noun="comparisons" itemClassName="border-b border-white/[0.07]" items={ONE_ON_ONE.map((l) => <PageRow key={l.href} {...l} />)} />
            </div>
          </div>
          <div id="alternatives" className="scroll-mt-28">
            <h3 className="text-title-24 text-ink">Alternatives</h3>
            <p className="mt-2 text-body-15 text-ink-secondary">Leaving a tool, or it costs too much? What people move to, and why.</p>
            <div className="mt-5">
              <MoreList first={7} noun="alternatives" itemClassName="border-b border-white/[0.07]" items={ALTERNATIVES.map((l) => <PageRow key={l.href} {...l} />)} />
            </div>
          </div>
        </div>
        <div id="buyer-guides" className="mt-14 scroll-mt-28">
          <h3 className="text-title-24 text-ink">Prices and buyer guides</h3>
          <ul className="mt-5 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {BUYER_GUIDES.map((l) => (
              <li key={l.href} className="border-b border-white/[0.07]">
                <PageRow {...l} />
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="table" index="02" label="Side by side" note={`checked ${LAST_CHECKED}`}>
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

      <Section index="03" label="Plain trade-offs" note="what to weigh">
        <SectionHeader title="Where they lead. Where we differ." sub="The short version, without spin." />
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <TradeCard title="Where the paid tools are ahead" tone="them" items={THEY_LEAD} />
          <TradeCard title="Where Prominelle is different" tone="us" items={WE_DIFFER} />
        </div>
      </Section>

      <Section index="04" label="Sources" note="dated, linked">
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

      <Section index="05" label="Questions" note="about this page">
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
