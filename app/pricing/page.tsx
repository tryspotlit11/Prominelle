import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import { Section, MatrixTable, SpecTable, QARows } from "@/components/page/Spec";

export const metadata: Metadata = {
  title: "Pricing — ReachRadar",
  description:
    "ReachRadar is free while in beta. Full scans, complete source lists and saved reports — no card, no trial timer.",
};

/* A single free plan does not need a pricing page; it needs an honest one.
   The matrix exists so the "later" column is visible rather than hidden —
   a reader deciding whether to invest time in a beta tool wants to know
   what is coming and what it will cost them, and refusing to show the
   second column is what makes free tools feel like bait. */
const MATRIX: [string, boolean, boolean][] = [
  ["Full AI visibility scan", true, true],
  ["Complete citation source list", true, true],
  ["Gap analysis against competitors", true, true],
  ["Fan-out query map", true, true],
  ["Saved reports", true, true],
  ["Shareable report link", true, true],
  ["Scheduled re-scans", false, true],
  ["Change alerts", false, true],
  ["Multi-brand tracking", false, true],
  ["Team and agency accounts", false, true],
  ["API access", false, true],
];

const TERMS: [string, React.ReactNode][] = [
  ["price today", "Free. No card, no trial timer, no scan quota."],
  [
    "what changes later",
    "Paid plans will add the rows marked in the second column. Everything in the first column stays free.",
  ],
  [
    "notice",
    "Beta users get advance notice by email before any paid plan goes live. Nothing switches to paid without you agreeing to it.",
  ],
  ["account", "Optional. Scans run without one; an account only saves reports."],
];

const FAQ = [
  {
    q: "Why is it free?",
    a: "It is in beta and the data is worth more to us than the revenue right now. Every scan tells us which categories and engines to handle better.",
  },
  {
    q: "Is there a scan limit?",
    a: "No hard limit today. If usage from one account starts to affect the service we will get in touch rather than silently throttle you.",
  },
  {
    q: "Will my free reports disappear when paid plans launch?",
    a: "No. Reports you have already run stay accessible on the same URLs.",
  },
  {
    q: "What happens to my data if I stop using it?",
    a: "You can request deletion at any time and we remove the account and its reports. See the privacy page for the detail.",
  },
];

export default function PricingPage() {
  return (
    <PageShell
      eyebrow="pricing"
      title="Free while in beta."
      subtitle="Everything the product does today costs nothing. Here is exactly what that includes, and what will sit behind a plan later."
    >
      <div className="flex flex-col gap-14">
        <Reveal>
          <Section n={1} title="What's included">
            <MatrixTable cols={["beta — free", "paid — later"]} rows={MATRIX} />
            <div className="mt-9">
              <a
                href="/#checker"
                className="btn-primary inline-flex px-6 py-3 text-body-15 font-[510]"
              >
                Run a free scan →
              </a>
              <p className="mt-3.5 text-body-13 text-ink-faint">
                No signup. We detect your brand, category and competitors from
                the domain.
              </p>
            </div>
          </Section>
        </Reveal>

        <Reveal delay={80}>
          <Section n={2} title="The terms, in four lines">
            <SpecTable rows={TERMS} />
          </Section>
        </Reveal>

        <Reveal delay={100}>
          <Section n={3} title="Questions">
            <QARows items={FAQ} />
          </Section>
        </Reveal>
      </div>
    </PageShell>
  );
}
