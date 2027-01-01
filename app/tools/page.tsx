import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader } from "@/components/site/Section";
import { AnswerFragment } from "@/components/site/fragments";
import { type FaqItem } from "@/components/marketing/Faq";
import ToolPath from "@/components/resources/ToolPath";
import ToolsHub from "@/components/free-tools/ToolsHub";
import { ALL_TOOLS, CATEGORIES } from "@/lib/free-tools/catalog";
import { FaqBlock, PrimaryButton } from "@/components/site/pages/existing/kit";
import { FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: { absolute: `${ALL_TOOLS.length} Free SEO and AI Visibility Tools, No Signup | Prominelle` },
  description: "Free tools for SEO, AI visibility, keywords, content and domains. Check a page, its authority, its links and its AI bots. No signup and no card.",
  alternates: { canonical: "/tools" },
};

/* Every free tool on one page (the only tools link in the footer): search,
   groups with "Show all", then the order to use them in and the one question
   no tool here can answer, which is what the scan is for. */

const FAQ: FaqItem[] = [
  {
    q: "Are the tools really free?",
    a: "Yes. No account, no email and no card. They cost us very little to run, and some visitors later try the full scan.",
  },
  {
    q: "What do the tools read?",
    a: "The site checks open public pages and files, as any visitor could, and ask open sources such as Wikipedia and Common Crawl. The writing tools send your text to an AI service, normally Google's Gemini, and we don't save it. The calculators and counters work on your own device.",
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
      title="Free tools to get found."
      subtitle="Check your site, find keywords, write better pages and see if AI can read them. No account needed."
      planet={false}
      visual={<ToolsHub tools={ALL_TOOLS} groups={CATEGORIES} />}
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
