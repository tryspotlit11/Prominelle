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
  title: "Refund policy — Prominelle",
  description:
    "How cancelling and refunds work for Prominelle's paid plans — in plain language.",
};

const EMAIL = "hello@prominelle.com";

/* Same pattern as Terms: the binding lines go in a table up front, so a
   buyer can answer "can I get my money back?" without reading prose. */
const SUMMARY: [string, React.ReactNode][] = [
  ["first payment", "Full refund if you ask within 14 days of your first payment on a plan. No reason needed."],
  ["cancelling", "Cancel any time from Settings → Plan. You keep paid features until the end of the period you paid for."],
  ["after 14 days", "No refunds for partly used months or years, but nothing more is charged once you cancel."],
  ["yearly plans", "Same 14-day window from the first yearly payment."],
  ["double charge or error", "Always refunded in full, whenever you spot it."],
];

const HOW: [string, React.ReactNode][] = [
  ["who sells it", "Payments are processed by Polar (polar.sh), our merchant of record. Your receipt and card statement show Polar."],
  ["how to ask", "Email us from your account email with the receipt or order number. We reply within 2 business days."],
  ["how it is paid back", "To the card or method you paid with. Banks usually show it within 5–10 business days."],
  ["free scan", "The free scan never charges you, so there is nothing to refund."],
];

const TOC = [
  { id: "short-version", label: "The short version" },
  { id: "chargebacks", label: "Before a chargeback" },
  { id: "how", label: "How refunds work" },
  { id: "questions", label: "Questions" },
];

export default function RefundPage() {
  return (
    <PageShell
      eyebrow="refund policy"
      title="Refund policy."
      subtitle="Cancel any time. Changed your mind in the first 14 days? You get your money back."
      planet={false}
      closing={false}
    >
      <LegalLayout updated="Last updated · 19 October 2026" toc={TOC}>
        <LegalSection id="short-version" n={1} title="The short version">
          <SpecTable rows={SUMMARY} />
        </LegalSection>

        <LegalCallout
          id="chargebacks"
          label="Before a chargeback"
          statement="Email us first. It is faster for you."
        >
          A refund from us arrives sooner than a bank dispute, and you keep
          access while we sort it out. Write to {EMAIL} and we will fix it.
        </LegalCallout>

        <LegalSection id="how" n={2} title="How refunds work">
          <SpecTable rows={HOW} />
        </LegalSection>

        <LegalSection
          id="questions"
          n={3}
          title="Questions"
          lede="Same inbox as everything else."
        >
          <MailButton email={EMAIL} />
        </LegalSection>
      </LegalLayout>
    </PageShell>
  );
}
