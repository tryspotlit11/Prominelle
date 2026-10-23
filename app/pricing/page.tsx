import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader, SpecRows } from "@/components/site/Section";
import { IconTile } from "@/components/site/SiteIcon";
import PlanCards from "@/components/marketing/pricing/PlanCards";
import WorkspaceFragment from "@/components/marketing/pricing/WorkspaceFragment";
import UsageFragment from "@/components/marketing/pricing/UsageFragment";
import { type FaqItem } from "@/components/marketing/Faq";
import { Chip, FaqBlock, TextLink } from "@/components/site/pages/existing/kit";
import { FACTS, type IconName } from "@/lib/site-data";
import { getPlan } from "@/lib/plans";

const FREE = getPlan("free");
const PRO = getPlan("pro");

export const metadata: Metadata = {
  title: "Pricing — Spotlit",
  description:
    "Spotlit pricing: a free plan with no card, or Pro for more brands and scans. Real ChatGPT answers, every source, your fixes and weekly re-checks.",
};

/* TEST pricing (11 Oct): Free and Pro from lib/plans.ts, so this page and
   the app's limits can never disagree. Both plans get every built feature;
   they differ by brands and scans. Real prices come before launch. */

const INCLUDED = [
  "AI visibility scan for any brand",
  "Your rank against competitors",
  "Every page AI cites, linked",
  "Fixes with ready-to-use drafts",
  "A weekly re-check",
  "A dashboard you can share",
];


const LOOP: { icon: IconName; title: string; body: string }[] = [
  { icon: "radar", title: "See who AI names", body: "Your buying questions, the brands each answer names, and your rank." },
  { icon: "sources", title: "See the pages behind it", body: "Every page each answer cited, with a link you can open." },
  { icon: "fix", title: "Fix what matters first", body: "A ranked list of pages to get onto, with drafts to send." },
  { icon: "changelog", title: "Watch it every week", body: "Your brand is re-checked weekly, so you see what moved." },
];

const FAIR_USE = [
  { k: `${FREE.scansPerMonth} scans a month on Free, ${PRO.scansPerMonth} on Pro`, v: "New scans and weekly re-checks both count toward it." },
  { k: "Tracking pauses when you're away", v: "On Free, if you don't sign in for 30 days, weekly re-checks pause." },
  { k: "Why a cap at all", v: "Every scan asks the real ChatGPT app each of your questions, and that costs money. The cap keeps Free free." },
];

const FAQ: FaqItem[] = [
  {
    q: "What does Pro add?",
    a: `More room: ${PRO.brands} brands instead of ${FREE.brands}, and ${PRO.scansPerMonth} scans a month instead of ${FREE.scansPerMonth}. Every feature is on both plans.`,
  },
  {
    q: "Is there a scan limit?",
    a: `Yes: ${FREE.scansPerMonth} scans a month on Free and ${PRO.scansPerMonth} on Pro. Weekly re-checks count toward it.`,
  },
  {
    q: "Can I use it for client work?",
    a: "Yes. Scan any domain, including a client's, track it weekly and export prompts and sources to CSV.",
  },
  {
    q: "Can I cancel Pro?",
    a: "Any time, from Settings → Plan & usage. Pro runs to the end of the month you paid for, then you move back to Free and keep your reports.",
  },
  {
    q: "What happens to my data if I stop using it?",
    a: "You can ask us to delete your account and its reports at any time.",
    link: { href: "/privacy", label: "Read the privacy policy" },
  },
];

export default function PricingPage() {
  return (
    <PageShell
      eyebrow="pricing"
      title="Simple pricing."
      subtitle="Start free. Move to Pro when you track more brands. Every feature is on both plans."
      actions={
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-body-13 text-ink-secondary">
          {["Free plan, no card", `Pro $${PRO.price}/month`, "Cancel any time"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      }
      visual={<PlanCards included={INCLUDED} />}
      closingTitle="Start with one domain."
      closingId="domain-pricing"
      wide
    >
      <Section index="01" label="What you get" note="the whole loop, both plans">
        <SectionHeader
          title="One free account. The whole loop."
          aside="Not a teaser and not a trial. The full dashboard, with every source and every fix, on Free too."
        />
        <div className="mt-14 grid items-center gap-12 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <ul className="grid gap-px overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.06]">
              {LOOP.map((l) => (
                <li key={l.title} className="flex gap-4 bg-bg p-5">
                  <IconTile name={l.icon} />
                  <div>
                    <h3 className="text-body-17 font-[500] text-ink">{l.title}</h3>
                    <p className="mt-1 text-body-15 text-ink-secondary">{l.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Reveal>
              <SpecRows
                rows={[
                  ["Each scan", FACTS.questionsPerScan],
                  ["Repeat runs", FACTS.repeatRuns],
                  ["Answers from", FACTS.engine],
                  ["Time", FACTS.scanTime],
                ]}
              />
            </Reveal>
          </div>
          <div className="lean-3d mx-auto w-full max-w-[34rem] pb-6">
            <WorkspaceFragment />
          </div>
        </div>
      </Section>

      <Section index="02" label="Fair use" note="the one limit">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div>
            <SectionHeader
              title="One limit, stated plainly."
              sub="Real ChatGPT answers are the one real cost of a scan. So each plan has a monthly cap."
            />
            <Reveal className="mt-10">
              <dl className="flex flex-col gap-6">
                {FAIR_USE.map((f) => (
                  <div key={f.k} className="border-l border-accent/40 pl-5">
                    <dt className="text-body-17 font-[500] text-ink">{f.k}</dt>
                    <dd className="mt-1 max-w-[52ch] text-body-15 text-ink-secondary">{f.v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            <Reveal className="mt-8">
              <TextLink href="/contact">Need more? Tell us what you&apos;re working on</TextLink>
            </Reveal>
          </div>
          <div className="lean-3d-r mx-auto w-full max-w-[28rem]">
            <UsageFragment />
            <p className="mt-4 text-center">
              <Chip>Sample numbers · the caps above are real</Chip>
            </p>
          </div>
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
