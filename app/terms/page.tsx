import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import { Section, SpecTable } from "@/components/page/Spec";

export const metadata: Metadata = {
  title: "Terms of Use — ReachRadar",
  description:
    "What ReachRadar is, what a report does and doesn't promise, and the rules for using it — in plain language.",
};

const EMAIL = "11reachradar@gmail.com";

function Mailto({ children }: { children: React.ReactNode }) {
  return (
    <a
      href={`mailto:${EMAIL}`}
      className="text-accent transition-colors hover:text-accent-hover"
    >
      {children}
    </a>
  );
}

/* Terms pages get skimmed for the two or three lines that actually bind
   the reader. Putting those in a table up front is not a design flourish —
   it is the difference between a document that was read and one that was
   scrolled past and agreed to anyway. */
const SUMMARY: [string, React.ReactNode][] = [
  ["what it is", "An AI visibility checker. It runs live searches and reports which websites are cited in answers about your category."],
  ["what it costs", "Nothing during beta."],
  [
    "what a report is",
    "A snapshot of one moment. Not a guarantee of current or future results.",
  ],
  ["stability", "Beta. Features may change or be removed without notice."],
  [
    "liability",
    "Provided as-is. Our total liability is capped at what you paid — which during beta is zero.",
  ],
];

const USE: [string, React.ReactNode][] = [
  ["scraping", "Don't scrape, crawl or automate requests against the scan API."],
  ["resale", "Don't resell, redistribute or repackage report data as your own product."],
  ["other brands", "Don't use the service to harm or misrepresent another brand."],
  ["integrations", "Don't attempt to reverse-engineer the AI provider integrations."],
  ["the law", "Don't use the service in any way that breaks it."],
];

const ACCOUNT: [string, React.ReactNode][] = [
  ["your side", "Keep your account secure. You are responsible for activity under it."],
  [
    "our side",
    "We may suspend or terminate accounts that break these terms, abuse the service, or put other users or the platform at risk.",
  ],
  [
    "changes to these terms",
    "We may update them as the product evolves. Continued use after a change means you accept it, and the date at the top of this page changes when it happens.",
  ],
];

export default function TermsPage() {
  return (
    <PageShell
      eyebrow="terms of use"
      title="Terms of use."
      subtitle="Plain language, and short enough to actually read. The table is the summary; the sections are the detail."

    >
      <div className="flex flex-col gap-14">
        <Reveal>
          <p className="label-mono text-ink-faint">last updated · august 2026</p>
        </Reveal>

        <Reveal delay={60}>
          <Section n={1} title="The short version">
            <SpecTable rows={SUMMARY} />
          </Section>
        </Reveal>

        {/* The single most important caveat in the document, so it gets the
            same treatment as the public-links warning on the privacy page. */}
        <Reveal delay={80}>
          <div className="ticks border border-hairline-strong bg-surface p-6 sm:p-7">
            <p className="label-mono mb-3 text-accent">the one real caveat</p>
            <p className="text-body-17 text-ink">
              AI answers change. A report is a snapshot, not a promise.
            </p>
            <p className="mt-3 max-w-[64ch] text-body-15 text-ink-secondary">
              Citations shift as models update, as source pages change, and as
              new sites earn authority. We don't guarantee the accuracy,
              completeness or currency of anything in a report. Use it as a
              directional signal — which sources hold your category — not as a
              definitive measure.
            </p>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <Section
            n={2}
            title="Acceptable use"
            lede="Five rules, all of them the obvious ones."
          >
            <SpecTable rows={USE} />
          </Section>
        </Reveal>

        <Reveal delay={120}>
          <Section n={3} title="Accounts and changes">
            <SpecTable rows={ACCOUNT} />
          </Section>
        </Reveal>

        <Reveal delay={140}>
          <Section
            n={4}
            title="Questions"
            lede="Same inbox as everything else."
          >
            <p className="font-mono text-body-15">
              <Mailto>{EMAIL}</Mailto>
            </p>
          </Section>
        </Reveal>
      </div>
    </PageShell>
  );
}
