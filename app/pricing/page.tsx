import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader } from "@/components/site/Section";
import { IconTile } from "@/components/site/SiteIcon";
import ProPlanCard from "@/components/marketing/pricing/ProPlanCard";
import { type FaqItem } from "@/components/marketing/Faq";
import { FaqBlock } from "@/components/site/pages/existing/kit";
import { type IconName } from "@/lib/site-data";
import { PRICING, getPlan } from "@/lib/plans";
import { foundingSpotsLeft, yearlyEnabled } from "@/lib/billing";

const PRO = getPlan("pro");
const F = PRICING.founding;

/* Static page, refreshed every 5 minutes so the founding spots count stays
   close to true without calling Polar on every view (perf rule: marketing
   pages stay static). */
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Pricing — Spotlit",
  description: `One plan: Spotlit Pro, $${PRICING.monthly} a month. Founding price $${F.monthly} for the first ${F.spots} customers. Real ChatGPT answers, every cited page, weekly tracking and fixes. Your first scan is free.`,
};

/* Launch pricing (founder, 24 Oct): one plan, $29 list, $19 founding for
   the first 100 (lib/plans.ts PRICING). Competitor pages studied before
   writing this one: RadarKit, Profound, Trakkr, Peec, Otterly
   (marketing/competitors/2026-10-01-website-teardown). What we kept: one
   short promise line, the price and button together, numbers first, the
   yearly saving named. What we dropped: plan grids, "contact sales", add-on
   tables. One plan needs none of them. */

const LOOP: { icon: IconName; title: string; body: string }[] = [
  { icon: "radar", title: "Track", body: "Who ChatGPT names for your 25 questions." },
  { icon: "sources", title: "Understand", body: "Every page behind each answer." },
  { icon: "fix", title: "Improve", body: "Up to 3 drafted priorities each week on Pro." },
  { icon: "changelog", title: "Measure", body: "Before-and-after results on the same questions." },
];

const FAQ: FaqItem[] = [
  {
    q: "What is the founding price?",
    a: `${F.monthly} a month (${F.yearly} a year) instead of ${PRICING.monthly}, for the first ${F.spots} customers. Yours for as long as you stay subscribed, new AI engines included.`,
  },
  {
    q: "Is there a free plan?",
    a: "Your first scan is free, no card. Weekly tracking and more brands are on Pro.",
    link: { href: "/scan", label: "Run your free scan" },
  },
  {
    q: "Which AI do you track?",
    a: "ChatGPT today, from the real app, not an API. Perplexity and Google AI are next.",
  },
  {
    q: "Can I cancel?",
    a: "Anytime, in Settings → Plan. Changed your mind in the first 14 days? Full refund.",
    link: { href: "/refund", label: "Read the refund policy" },
  },
  {
    q: "Are there limits?",
    a: `${PRO.brands} brands, ${PRO.scansPerMonth} scans and ${PRO.contentPerMonth} written pages a month. Most brands use far less.`,
  },
  {
    q: "Can I use it for client work?",
    a: `Yes. Up to ${PRO.brands} brands, each with its own report.`,
  },
  {
    q: "What happens to my data if I stop?",
    a: "Your reports stay. Ask us anytime to delete them.",
    link: { href: "/privacy", label: "Read the privacy policy" },
  },
];

export default async function PricingPage() {
  const [spotsLeft, yearlyAvailable] = await Promise.all([foundingSpotsLeft(), Promise.resolve(yearlyEnabled())]);

  return (
    <PageShell
      eyebrow="pricing"
      title="Scan free. Track and improve with Pro."
      subtitle="Start with your ChatGPT visibility report. Pro adds weekly tracking, prioritized fixes, and before-and-after measurement."
      actions={
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-body-13 text-ink-secondary">
          {["First scan free", "Cancel anytime", "14-day refund"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      }
      visual={<ProPlanCard spotsLeft={spotsLeft} yearlyAvailable={yearlyAvailable} />}
      closingTitle="Start with one free scan."
      closingId="domain-pricing"
      wide
    >
      <Section index="01" label="What you get" note="the whole loop">
        <SectionHeader
          title="The whole loop. One plan."
          aside="No tiers, no add-ons. Pro is the whole product."
        />
        <Reveal className="mt-12">
          <ul className="grid gap-px overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2">
            {LOOP.map((l) => (
              <li key={l.title} className="flex gap-4 bg-bg p-6">
                <IconTile name={l.icon} />
                <div>
                  <h3 className="text-body-17 font-[500] text-ink">{l.title}</h3>
                  <p className="mt-1 text-body-15 text-ink-secondary">{l.body}</p>
                </div>
              </li>
            ))}
          </ul>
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
