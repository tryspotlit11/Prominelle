import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader } from "@/components/site/Section";
import PlanCards from "@/components/marketing/pricing/PlanCards";
import WhatYouGet from "@/components/marketing/pricing/WhatYouGet";
import CompareTable from "@/components/marketing/pricing/CompareTable";
import { type FaqItem } from "@/components/marketing/Faq";
import { FaqBlock } from "@/components/site/pages/existing/kit";
import { getPlan, PLAN_PRICING } from "@/lib/plans";
import { COUNTRY_COUNT, PLAN_COPY } from "@/lib/plan-copy";
import { billingEnabled, growthEnabled, yearlyEnabled } from "@/lib/billing";

const PRO = getPlan("pro");
const GROWTH = getPlan("growth");

export const metadata: Metadata = {
  title: "Pricing — Prominelle",
  description: `Pro $${PLAN_PRICING.pro.monthly} a month: ${PRO.questions} buyer questions, checked every week. Growth $${PLAN_PRICING.growth.monthly} a month: ${GROWTH.questions} questions across ${GROWTH.brands} brands, checked every day. Both check ChatGPT, Google AI Mode and Gemini and tell you what to fix next, with the draft written. Your first scan is free.`,
};

/* Two plans (founder, 21 Dec; numbers and page rebuilt 23 Dec). The page
   answers four things in order: what it costs (panel), what that buys
   (three steps), what exactly is in each plan (table), and the doubts
   (FAQ). Static: nothing here changes per visitor. */

const FAQ: FaqItem[] = [
  {
    q: "Which plan do I need?",
    a: "One product: Pro. Two or three products, or you want fresh numbers every day: Growth.",
  },
  {
    q: "What is a buyer question?",
    a: `Something your buyer asks AI, like "best CRM for a small agency". We ask it in all three AIs and save who gets named and which pages are cited. We write the first set for you, and you can change any of them.`,
  },
  {
    q: `Is ${PRO.questions} questions enough?`,
    a: `For one product, usually yes. Each is asked in three AIs, so that is ${(PRO.questions ?? 0) * 3} answers in every check. It covers the questions closest to buying; more questions mostly repeat them in other words.`,
  },
  {
    q: "Can I track more than one country?",
    a: `Yes. AI names different brands in different countries, so pick where you sell (any of ${COUNTRY_COUNT}). A second country asks your questions there too, and each one counts again: ${PRO.questions} questions in 2 countries use ${(PRO.questions ?? 0) * 2}.`,
  },
  {
    q: "What is an AI-written article?",
    a: "A full page for your site, written for a question where AI doesn't name you yet. Or a better version of a page you have. You edit it, then publish it yourself or send it to your site.",
  },
  {
    q: "Will AI name me after this?",
    a: "Nobody can promise that, and we don't. You get the fixes most likely to help, best first, and an honest check of each one against new answers.",
  },
  {
    q: "Is there a free plan?",
    a: "Your first scan is free, no card. Regular checks start with Pro.",
    link: { href: "/scan", label: "Run your free scan" },
  },
  {
    q: "Can I cancel or get my money back?",
    a: "Cancel any time in Settings → Plan. Changed your mind in the first 14 days? Full refund.",
    link: { href: "/refund", label: "Read the refund policy" },
  },
];

export default function PricingPage() {
  return (
    <PageShell
      eyebrow="pricing"
      title={
        <>
          See where AI skips you.
          <br />
          Then fix it.
        </>
      }
      subtitle="Both plans check ChatGPT, Google AI Mode and Gemini, tell you what to do next with the draft written for you, and show you what worked."
      visual={<PlanCards plans={PLAN_COPY} yearlyAvailable={yearlyEnabled()} growthAvailable={growthEnabled() || !billingEnabled()} />}
      closingTitle="Start with one free scan."
      closingId="domain-pricing"
      wide
    >
      <Section index="01" label="What you get" note="every week">
        <SectionHeader title={
            <>
              Not another chart.
              <br />
              A way to get named.
            </>
          }
          aside="A number alone changes nothing. Prominelle gives you the next thing to do, then checks if it helped."
        />
        <Reveal className="mt-10">
          <WhatYouGet />
        </Reveal>
      </Section>

      <Section index="02" label="Compare" note="plan by plan">
        <SectionHeader title="Compare plans" aside="Same product in both. Growth covers more brands and questions, and checks every day." />
        <div className="mt-10">
          <CompareTable growthAvailable={growthEnabled() || !billingEnabled()} />
        </div>
      </Section>

      <Section index="03" label="Questions" note="about the price">
        <FaqBlock
          id="pricing-faq"
          title="About the price"
          sub={
            <>
              Something else on your mind?{" "}
              <a href="/contact" className="rounded text-accent transition-colors hover:text-accent-hover">
                Ask us directly
              </a>
              .
            </>
          }
          items={FAQ}
          schema
        />
      </Section>
    </PageShell>
  );
}
