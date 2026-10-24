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
  { icon: "radar", title: "See who ChatGPT names", body: "Your 25 buying questions, the brands each answer names, and your rank." },
  { icon: "sources", title: "See the pages behind it", body: "Every page each answer cited, with a link you can open." },
  { icon: "fix", title: "Fix the gaps", body: "What to write and where to get listed, with drafts ready to use." },
  { icon: "changelog", title: "Watch it move", body: "Re-checked every week, so you see what changed and why." },
];

const FAQ: FaqItem[] = [
  {
    q: "What is the founding price?",
    a: `The first ${F.spots} customers pay $${F.monthly} a month (or $${F.yearly} a year) instead of $${PRICING.monthly} ($${PRICING.yearly}). You keep it for as long as you stay subscribed, even when we add more AI engines.`,
  },
  {
    q: "Is there a free plan?",
    a: "Your first scan is free, with no card: one brand, the full report, every source. Weekly tracking, more brands and more scans are on Pro.",
    link: { href: "/scan", label: "Run your free scan" },
  },
  {
    q: "Which AI do you track?",
    a: "ChatGPT today, using answers from the real ChatGPT app, not an API imitation. Perplexity and Google AI come next.",
  },
  {
    q: "Can I cancel?",
    a: "Any time, from Settings → Plan. Pro runs to the end of the period you paid for. Ask within 14 days of your first payment and you get all of it back.",
    link: { href: "/refund", label: "Read the refund policy" },
  },
  {
    q: "Are there limits?",
    a: `Up to ${PRO.brands} brands, ${PRO.scansPerMonth} scans and ${PRO.contentPerMonth} written pages a month. Weekly re-checks count as scans. Most brands use a fraction of this.`,
  },
  {
    q: "Can I use it for client work?",
    a: `Yes. Track up to ${PRO.brands} brands, yours or your clients', each with its own report.`,
  },
  {
    q: "What happens to my data if I stop?",
    a: "Your reports stay in your account. You can ask us to delete the account and its reports at any time.",
    link: { href: "/privacy", label: "Read the privacy policy" },
  },
];

export default async function PricingPage() {
  const [spotsLeft, yearlyAvailable] = await Promise.all([foundingSpotsLeft(), Promise.resolve(yearlyEnabled())]);

  return (
    <PageShell
      eyebrow="pricing"
      title="One plan. Everything in it."
      subtitle="See what ChatGPT says about your brand, every page it trusts, and what to fix. One price, no add-ons."
      actions={
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-body-13 text-ink-secondary">
          {["First scan free, no card", "Cancel any time", "14-day refund"].map((t) => (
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
          title="Track, understand, fix. Every week."
          aside="No tiers to compare and no feature held back. Pro is the whole product."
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
