import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Section, { SectionHeader } from "@/components/site/Section";
import Faq, { type FaqItem } from "@/components/marketing/Faq";
import { PRICING } from "@/lib/plans";
import { GhostButton, PrimaryButton } from "@/components/site/pages/existing/kit";

export const metadata: Metadata = {
  title: "Free ChatGPT Visibility Checker — Prominelle",
  description: "Check whether ChatGPT recommends your business, see competing brands and discover the sources behind its answers. Your first Prominelle scan is free.",
};

/* Two buyer questions from our own tracking (Improve, 20 Dec). */
const QUESTIONS: FaqItem[] = [
  {
    q: "What should an AI visibility checker for brand monitoring show you?",
    a: "Real answers, not estimates: who ChatGPT names, how often, and every page it read. Prominelle collects answers from the real ChatGPT app and links each source, so you can check it yourself.",
  },
  {
    q: "Which AI visibility checker suits an early-stage software founder?",
    a: `One you can try before paying and act on without an SEO team. Prominelle's first scan is free with no card. Pro is $${PRICING.monthly} a month and adds weekly tracking and drafted fixes.`,
  },
];

export default function ChatGPTVisibilityChecker() {
  return (
    <PageShell
      eyebrow="Free ChatGPT visibility checker"
      title="Does ChatGPT recommend your business?"
      subtitle="Prominelle is an AI visibility checker for SaaS, web apps and online businesses. See which brands ChatGPT recommends instead of yours and the pages it reads. Your first scan is free."
      actions={<><PrimaryButton href="/scan">Run your free scan</PrimaryButton><GhostButton href="#sample">See a real example</GhostButton></>}
      visual={
        <div className="surface-premium rounded-[20px] p-7 sm:p-9" id="sample">
          <p className="text-body-13 text-ink-muted">Real example · our own check · US · 12 December 2026</p>
          <p className="mt-5 text-title-20 text-ink">ChatGPT named us in</p>
          <p className="mt-2 text-5xl font-semibold text-ink">0 of 8 answers</p>
          <p className="mt-5 text-body-15 text-ink-secondary">We were called Spotlit then. We asked eight SaaS buyer questions in the real ChatGPT app. Profound, Peec and Otterly appeared in almost every answer.</p>
          <p className="mt-4 text-body-13 text-ink-muted">One run per question in one market. Answers can vary across runs and over time.</p>
          <Link href="/research#prominelle-baseline" className="mt-5 inline-block text-body-15 font-medium text-accent">Read the method and baseline →</Link>
        </div>
      }
      closingTitle="See what ChatGPT says about your business."
      closingSub="Start with a free scan and explore the answers and sources."
      wide
    >
      <Section index="01" label="How it works">
        <SectionHeader title="From a buyer question to an answer you can check." />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["1. Enter your website", "Tell Prominelle about your business and confirm the questions buyers might ask."],
            ["2. Check the answers", "Prominelle checks real ChatGPT answers and shows the brands mentioned alongside their sources."],
            ["3. Find your next move", "Review the questions and cited pages to find opportunities to improve your visibility."],
          ].map(([title, description]) => (
            <div key={title} className="surface-premium rounded-[20px] p-6">
              <h3 className="text-title-20 text-ink">{title}</h3>
              <p className="mt-3 text-body-15 text-ink-secondary">{description}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section index="02" label="About the scan">
        <SectionHeader title="Built for businesses buyers compare online." sub="SaaS teams, web apps and online businesses can use Prominelle to understand how they appear for relevant buyer questions." />
        <p className="mt-5 max-w-prose text-body-15 text-ink-secondary">The first scan requires a free account. Results reflect the questions and answers collected at the time of the scan. Repeat checks help you see changes over time.</p>
      </Section>
      <Section index="03" label="Questions">
        <SectionHeader title="Choosing an AI visibility checker." />
        <div className="mt-10 max-w-3xl">
          <Faq items={QUESTIONS} schema />
        </div>
        <p className="mt-6 text-body-13 text-ink-muted">
          Last updated <time dateTime="2026-12-20">December 20, 2026</time>
        </p>
      </Section>
    </PageShell>
  );
}
