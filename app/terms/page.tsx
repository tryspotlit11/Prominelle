import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import { SpecTable } from "@/components/page/Spec";
import {
  LegalCallout,
  LegalLayout,
  LegalSection,
  MailButton,
} from "@/components/resources/Legal";

export const metadata: Metadata = {
  title: "Terms of use — Prominelle",
  description:
    "What Prominelle is, what a report does and doesn't promise, and the rules for using it — in plain language.",
};

const EMAIL = "hello@prominelle.com";

/* Terms pages get skimmed for the two or three lines that actually bind
   the reader. Putting those in a table up front is not a design flourish —
   it is the difference between a document that was read and one that was
   scrolled past and agreed to anyway. */
const SUMMARY: [string, React.ReactNode][] = [
  ["what it is", "An AI visibility checker. It runs live searches and reports which websites are cited in answers about your category."],
  ["what it costs", "Your first scan is free. Prominelle Pro is billed monthly or yearly; prices are on the pricing page."],
  [
    "what a report is",
    "A snapshot of one moment. Not a guarantee of current or future results.",
  ],
  ["stability", "Beta. Features may change or be removed without notice."],
  [
    "liability",
    "Provided as-is. Our total liability is capped at what you paid us in the last 12 months.",
  ],
];

const USE: [string, React.ReactNode][] = [
  ["scraping", "Don't scrape, crawl or automate requests against the scan API."],
  ["resale", "Don't resell, redistribute or repackage report data as your own product."],
  ["other brands", "Don't use the service to harm or misrepresent another brand."],
  ["integrations", "Don't attempt to reverse-engineer the AI provider integrations."],
  ["the law", "Don't use the service in any way that breaks it."],
];

const BILLING: [string, React.ReactNode][] = [
  ["who sells it", "Payments are processed by Polar (polar.sh), our merchant of record. Polar handles the card, the receipt and sales tax or VAT."],
  ["renewal", "Paid plans renew automatically each month or year until you cancel."],
  ["cancelling", "Cancel any time from Settings → Plan. You keep paid features until the end of the period you paid for."],
  ["refunds", <>Full refund within 14 days of your first payment. Details on the <a href="/refund" className="text-accent transition-colors hover:text-accent-hover">refund policy</a>.</>],
  ["price changes", "We tell you by email at least 14 days before a new price applies to your plan."],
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

/* Presentation only below: the wording above and in each section is the
   agreement itself and is kept exactly as written. */
const TOC = [
  { id: "short-version", label: "The short version" },
  { id: "caveat", label: "The one real caveat" },
  { id: "acceptable-use", label: "Acceptable use" },
  { id: "billing", label: "Plans and billing" },
  { id: "accounts", label: "Accounts and changes" },
  { id: "questions", label: "Questions" },
];

export default function TermsPage() {
  return (
    <PageShell
      eyebrow="terms of use"
      title="Terms of use."
      subtitle="Plain language, and short enough to actually read. The table is the summary; the sections are the detail."
      planet={false}
      closing={false}
    >
      <LegalLayout updated="Last updated · 19 October 2026" toc={TOC}>
        <LegalSection id="short-version" n={1} title="The short version">
          <SpecTable rows={SUMMARY} />
        </LegalSection>

        {/* The single most important caveat in the document, so it gets the
            same treatment as the public-links warning on the privacy page. */}
        <LegalCallout
          id="caveat"
          label="The one real caveat"
          statement="AI answers change. A report is a snapshot, not a promise."
        >
          Citations shift as models update, as source pages change, and as new
          sites earn authority. We don&apos;t guarantee the accuracy,
          completeness or currency of anything in a report. Use it as a
          directional signal — which sources hold your category — not as a
          definitive measure.
        </LegalCallout>

        <LegalSection
          id="acceptable-use"
          n={2}
          title="Acceptable use"
          lede="Five rules, all of them the obvious ones."
        >
          <SpecTable rows={USE} />
        </LegalSection>

        <LegalSection id="billing" n={3} title="Plans and billing">
          <SpecTable rows={BILLING} />
        </LegalSection>

        <LegalSection id="accounts" n={4} title="Accounts and changes">
          <SpecTable rows={ACCOUNT} />
        </LegalSection>

        <LegalSection
          id="questions"
          n={5}
          title="Questions"
          lede="Same inbox as everything else."
        >
          <MailButton email={EMAIL} />
        </LegalSection>
      </LegalLayout>
    </PageShell>
  );
}
