import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import { Section, SpecTable, QARows } from "@/components/page/Spec";

export const metadata: Metadata = {
  title: "Contact — ReachRadar",
  description:
    "Get in touch with the ReachRadar team for support, data requests or partnership enquiries. We reply within 1–2 business days.",
};

const EMAIL = "11reachradar@gmail.com";

function Mail({ subject, hint }: { subject: string; hint: string }) {
  return (
    <>
      <a
        href={`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`}
        className="font-mono text-body-15 text-accent transition-colors hover:text-accent-hover"
      >
        {EMAIL}
      </a>
      <span className="mt-1.5 block text-body-13 text-ink-muted">{hint}</span>
    </>
  );
}

/* One inbox, three subject lines. Pretending to have separate departments
   would be the easiest lie on the page and the least useful — routing by
   subject is what actually gets a reply to the right place faster. */
const ROUTES: [string, React.ReactNode][] = [
  [
    "support · bugs",
    <Mail
      key="s"
      subject="Support — ReachRadar"
      hint="Include the report URL or scan ID if you have one; it is the fastest way to a real answer."
    />,
  ],
  [
    "privacy · data",
    <Mail
      key="p"
      subject="Data request — ReachRadar"
      hint="Deletion, export, or any GDPR request. We action these before feature work."
    />,
  ],
  [
    "press · partnerships",
    <Mail
      key="b"
      subject="Partnership — ReachRadar"
      hint="Integrations, collaboration or media enquiries."
    />,
  ],
];

const RESPONSE: [string, React.ReactNode][] = [
  ["typical reply", "1–2 business days"],
  ["data requests", "Actioned within 30 days, usually the same week"],
  ["who answers", "The person who builds it. There is no support tier."],
  ["hours", "Weekdays. Anything sent at the weekend is picked up Monday."],
];

const FAQ = [
  {
    q: "How do I delete my account?",
    a: "Account settings inside the dashboard. Deletion is immediate and removes your profile.",
  },
  {
    q: "Can I delete a single report?",
    a: "Email the report URL and we remove it manually. Self-serve deletion for individual reports is on the roadmap.",
  },
  {
    q: "Are my reports private?",
    a: "No — anyone with the link can open a report. There is no access control on report URLs, so treat a link as public. Email us if you need one taken down.",
  },
  {
    q: "Which AI engine does ReachRadar use?",
    a: "Gemini, with Google Search grounding. Every citation in a report came from a live query at the moment you ran it, not from cached training data.",
  },
];

export default function ContactPage() {
  return (
    <PageShell
      eyebrow="contact"
      title="Get in touch."
      subtitle="One inbox, answered by the person who builds the product."
    >
      <div className="flex flex-col gap-14">
        <Reveal>
          <Section n={1} title="Where to write">
            <SpecTable rows={ROUTES} />
          </Section>
        </Reveal>

        <Reveal delay={80}>
          <Section n={2} title="What to expect">
            <SpecTable rows={RESPONSE} />
          </Section>
        </Reveal>

        <Reveal delay={100}>
          <Section n={3} title="Answered already">
            <QARows items={FAQ} />
          </Section>
        </Reveal>
      </div>
    </PageShell>
  );
}
