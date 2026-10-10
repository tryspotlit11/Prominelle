import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader } from "@/components/site/Section";
import { type FaqItem } from "@/components/marketing/Faq";
import CopyEmail from "@/components/marketing/contact/CopyEmail";
import ContactComposer, { type ContactRoute } from "@/components/marketing/contact/ContactComposer";
import { MailIcon } from "@/components/marketing/icons";
import { FaqBlock } from "@/components/site/pages/existing/kit";

export const metadata: Metadata = {
  title: "Contact — Spotlit",
  description:
    "Email the Spotlit team for support, data requests or partnerships. One inbox, answered by the person who builds the product, usually within 1–2 business days.",
};

const EMAIL = "11reachradar@gmail.com";
const mailto = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

/* One inbox, three subject lines. Pretending to have separate departments
   would be the easiest lie on the page and the least useful — routing by
   subject is what actually gets a reply to the right place faster. */
const ROUTES: ContactRoute[] = [
  {
    id: "support",
    title: "Support and bugs",
    body: "Something broken or unclear?",
    subject: "Support — Spotlit",
    cta: "Email support",
    hint: "Include the domain you scanned and roughly when. It's the fastest way to a real answer.",
  },
  {
    id: "data",
    title: "Privacy and data",
    body: "Deletion, export or any GDPR request.",
    subject: "Data request — Spotlit",
    cta: "Send a data request",
    hint: "Tell us what you'd like deleted or exported. We handle these before feature work.",
  },
  {
    id: "partner",
    title: "Press and partnerships",
    body: "Integrations, collaborations or media.",
    subject: "Partnership — Spotlit",
    cta: "Start a conversation",
    hint: "Integrations, collaborations or media enquiries. A few lines on what you have in mind is plenty.",
  },
];

const EXPECT = [
  { v: "1–2 business days", note: "Typical time to a first reply." },
  { v: "Within 30 days", note: "For data requests. Usually the same week." },
  { v: "Straight to the builder", note: "No support tier and no ticket queue." },
  { v: "Weekdays", note: "Weekend email is picked up on Monday." },
];

const FAQ: FaqItem[] = [
  {
    q: "How do I delete my account?",
    a: "From account settings inside the dashboard. Deletion is immediate and removes your profile.",
  },
  {
    q: "Can I delete a single scan?",
    a: "Email us the domain and date and we will remove it by hand. Self-serve deletion for single scans is planned.",
  },
  {
    q: "Are my reports private?",
    a: "Yes. Your scans are only shown inside your own signed-in dashboard. There are no public report links.",
  },
  {
    q: "Which AI does Spotlit use?",
    a: "Our own AI model, answering from a live web search run at the moment you scan. Every source in a report came from that search, not from a model's memory. We don't query ChatGPT, Claude, Perplexity or other AI apps directly.",
  },
];

export default function ContactPage() {
  return (
    <PageShell
      eyebrow="contact"
      title="Talk to the person who builds it."
      subtitle="One inbox, no ticket queue. Most emails get a reply within 1–2 business days."
      actions={
        <>
          <a
            href={mailto("Hello — Spotlit")}
            className="btn-primary group inline-flex min-h-11 items-center gap-2 rounded-[10px] px-5 text-body-15 font-[500]"
          >
            <MailIcon size={16} />
            Email us
          </a>
          <CopyEmail email={EMAIL} />
        </>
      }
      visual={<ContactComposer email={EMAIL} routes={ROUTES} />}
      closingTitle="Or see your AI answers first."
      closingId="domain-contact"
      wide
    >
      <Section index="01" label="What to expect" note="replies, not tickets">
        <SectionHeader title="A real reply, from a real person." />
        <Reveal delay={100} className="mt-12">
          <ul className="grid gap-px overflow-hidden rounded-[20px] border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-4">
            {EXPECT.map((e, k) => (
              <li key={e.v} className="bg-bg p-6 sm:p-7">
                <p className="numeric text-[11px] font-[500] text-accent">{String(k + 1).padStart(2, "0")}</p>
                <p className="mt-3 text-title-20 font-[500] text-ink">{e.v}</p>
                <p className="mt-2 text-body-15 text-ink-secondary">{e.note}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </Section>

      <Section index="02" label="Questions" note="answered already">
        <FaqBlock
          id="contact-faq"
          title="Answered already"
          sub="The four things people ask most, so you don't have to wait for a reply."
          items={FAQ}
        />
      </Section>
    </PageShell>
  );
}
