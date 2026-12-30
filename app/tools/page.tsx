import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader } from "@/components/site/Section";
import { AnswerFragment } from "@/components/site/fragments";
import { type FaqItem } from "@/components/marketing/Faq";
import ToolPath from "@/components/resources/ToolPath";
import ToolPreview from "@/components/resources/ToolPreview";
import { ToolIconTile } from "@/components/resources/ToolIcon";
import { TOOLS } from "@/components/resources/tools";
import { Arrow, FaqBlock, GhostButton, PrimaryButton } from "@/components/site/pages/existing/kit";
import { CTA, FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Free AI visibility tools — Prominelle",
  description:
    "Free tools for AI visibility: find buyer questions, compare tool prices, check AI crawler access, fix robots.txt, and create llms.txt and schema. No signup.",
};

/* The index is a shop window (Trakkr's free-tools hub): the outputs
   as cards, the order to use them in, and then the one question no file on
   your own site can answer, which is what the scan is for. */

const FAQ: FaqItem[] = [
  {
    q: "Are the tools really free?",
    a: "Yes. No account, no email and no card. They cost us very little to run, and some visitors later try the full scan.",
  },
  {
    q: "What do the tools read?",
    a: "The site checks read your robots.txt, llms.txt and homepage, the same public files any crawler can see. The calculators only use the numbers you type. Nothing is installed on your site.",
  },
  {
    q: "Will fixing these get me named by AI?",
    a: "Not on their own. They remove reasons for AI to miss your site. Whether AI names you depends mostly on the pages it cites about your category, which is what the full scan shows.",
  },
  {
    q: "How is the full scan different?",
    a: `The scan asks ${FACTS.questionsPerScan} in your category, answers them with ${FACTS.engine}, and shows which brands are named and every page each answer cited. It needs a free account.`,
  },
];

export default function ToolsIndex() {
  return (
    <PageShell
      eyebrow="Free tools"
      title="Free tools to get found by AI."
      subtitle="Check if AI can read your site, find the questions your buyers ask, and compare what tools cost. No account needed."
      actions={
        <>
          <PrimaryButton href="/tools/ai-crawler-check">Start with the crawler check</PrimaryButton>
          <GhostButton href="/tools/chatgpt-visibility-checker">Check ChatGPT visibility</GhostButton>
        </>
      }
      visual={
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <li key={t.id} className="rounded-[20px] bg-bg">
              <Link
                href={t.href}
                className="surface-premium group flex h-full flex-col rounded-[20px] p-2 transition-transform duration-300 ease-signal hover:-translate-y-1"
              >
                <ToolPreview id={t.id} />
                <div className="flex flex-1 flex-col px-4 pb-4 pt-5 sm:px-5 sm:pb-5">
                  <div className="flex items-center gap-3.5">
                    <ToolIconTile name={t.id} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-[500] uppercase tracking-[0.08em] text-ink-muted">{t.category}</p>
                      <h2 className="mt-0.5 text-title-20 text-ink">{t.name}</h2>
                    </div>
                    {t.badge && (
                      <span className="shrink-0 rounded-full bg-accent/15 px-2.5 py-0.5 text-[12px] font-[550] text-accent">
                        {t.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-body-15 text-ink-secondary">{t.line}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                    <span className="text-body-13 text-ink-muted">Free · No signup</span>
                    <span className="inline-flex items-center gap-1.5 text-body-13 font-[500] text-ink transition-colors group-hover:text-accent">
                      {t.verb}
                      <Arrow />
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      }
      closingTitle="Fixed the basics? See if AI names you."
      closingId="domain-tools"
      wide
    >
      <Section index="01" label="Where to start" note="the order that matters">
        <SectionHeader
          align="center"
          title="Four steps, in the order that matters."
          sub="Fix access first, then describe your brand, then check what AI actually says about you."
        />
        <div className="mt-14">
          <ToolPath />
        </div>
      </Section>

      <Section index="02" label="What a file can't tell you" note="the scan">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <SectionHeader
              title="Files open the door. The answer is decided elsewhere."
              sub="AI names the brands its sources name: review sites, roundups, forums. The scan shows which pages those are for your category, and whether you're on them."
            />
            <Reveal className="mt-9 flex flex-wrap items-center gap-3">
              <PrimaryButton />
              <span className="text-body-13 text-ink-muted">{FACTS.priceDetail}</span>
            </Reveal>
          </div>
          <div className="lean-3d-r mx-auto w-full max-w-[34rem] pb-8">
            <AnswerFragment q={1} />
          </div>
        </div>
      </Section>

      <Section index="03" label="Questions" note="about the free tools">
        <FaqBlock id="tools-faq" title="About the free tools" items={FAQ} schema />
      </Section>
    </PageShell>
  );
}
