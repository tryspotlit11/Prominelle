import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader } from "@/components/site/Section";
import PlanCards from "@/components/marketing/pricing/PlanCards";
import CompareTable from "@/components/marketing/pricing/CompareTable";
import { type FaqItem } from "@/components/marketing/Faq";
import { FaqBlock } from "@/components/site/pages/existing/kit";
import { getPlan, PLAN_PRICING, FOUNDING_SPOTS } from "@/lib/plans";
import { PLAN_COPY } from "@/lib/plan-copy";
import { foundingSpotsLeft, yearlyEnabled } from "@/lib/billing";

const P = PLAN_PRICING.pro;
const G = PLAN_PRICING.growth;
const GROWTH = getPlan("growth");

/* Static page, refreshed every 5 minutes so the founding spots count stays
   close to true without calling Polar on every view (perf rule: marketing
   pages stay static). */
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Pricing — Spotlit",
  description: `Two plans. Pro $${P.monthly} a month: one brand, checked every week. Growth $${G.monthly} a month: three brands or countries, checked every day. ChatGPT, Google AI Mode and Gemini on both. Founding price for the first ${FOUNDING_SPOTS} customers. Your first scan is free.`,
};

/* Two plans (founder, 21 Dec; was one $29 plan since 24 Oct). Pricing
   pages read 20 Dec: RadarKit, Rank Prompt, Monroya, Trakkr, Peec,
   Promptwatch, Otterly (docs/context/PRODUCT_CONTEXT.md decision history).
   The page answers three things in order: which plan (cards), what exactly
   is in it (compare table), and the doubts (FAQ). */

const FAQ: FaqItem[] = [
  {
    q: "Which plan do I need?",
    a: `One product in one country: Pro. Several products, or one product sold in several countries: Growth (${GROWTH.places} places, any mix).`,
  },
  {
    q: "What is a place?",
    a: "One brand in one country. AI answers change by country, so each one is checked on its own. Growth's 3 places can be 3 brands, or 1 brand in 3 countries.",
  },
  {
    q: "Why does Growth check every day?",
    a: "AI gives a slightly different answer each time. More checks make your number steadier, and show sooner when a fix starts working. The work itself stays weekly: 3 moves a week.",
  },
  {
    q: "Which AI apps do you check?",
    a: "ChatGPT, Google AI Mode and Gemini, on every plan. We ask the real apps, logged out, like a new buyer. No per-AI fees.",
  },
  {
    q: "What is the founding price?",
    a: `For the first ${FOUNDING_SPOTS} customers: Pro $${P.founding.monthly} instead of $${P.monthly}, Growth $${G.founding.monthly} instead of $${G.monthly}. You keep it for as long as you stay subscribed.`,
  },
  {
    q: "What are pages written by AI?",
    a: "Full drafts of a new page, or a better version of one you have, written for the questions you are losing. You edit and publish them.",
  },
  {
    q: "Is there a free plan?",
    a: "Your first scan is free, no card. Tracking starts with Pro.",
    link: { href: "/scan", label: "Run your free scan" },
  },
  {
    q: "Can I cancel or change plans?",
    a: "Anytime, in Settings → Plan. Changed your mind in the first 14 days? Full refund.",
    link: { href: "/refund", label: "Read the refund policy" },
  },
];

export default async function PricingPage() {
  const [spotsLeft, yearlyAvailable] = await Promise.all([foundingSpotsLeft(), Promise.resolve(yearlyEnabled())]);

  return (
    <PageShell
      eyebrow="pricing"
      title="Simple pricing. All three AIs on every plan."
      subtitle="Pick by how much you track. Both plans include Improve: the fixes, the drafts and the proof."
      visual={<PlanCards plans={PLAN_COPY} spotsLeft={spotsLeft} yearlyAvailable={yearlyAvailable} />}
      closingTitle="Start with one free scan."
      closingId="domain-pricing"
      wide
    >
      <Section index="01" label="Compare" note="plan by plan">
        <SectionHeader title="Compare plans" aside="Same product. Growth tracks more, and more often." />
        <Reveal className="mt-10">
          <CompareTable />
        </Reveal>
      </Section>

      <Section index="02" label="Questions" note="about the price">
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
