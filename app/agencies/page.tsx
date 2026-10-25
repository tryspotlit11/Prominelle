import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import Section, { SectionHeader } from "@/components/site/Section";
import { AnswerFragment, ProveFragment } from "@/components/site/fragments";
import { CrossSell, FaqBlock, FeatureRows, HeroActions, HeroStage } from "@/components/site/pages/product/ProductTemplate";
import { BuiltPlanned, LoopStrip, PortfolioBoard, ScheduleBoard, ShareBoard } from "@/components/site/pages/agencies/AgencyParts";
import { FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "AI visibility tool for agencies — Spotlit",
  description:
    "Scan prospects before the call, track every client's AI visibility weekly, export the data and show before-and-after results. Free while we build.",
};

/* For agencies — the same kit as the product pages, with the agency loop
   (Pitch → Deliver → Report → Prove) as the spine. Only built features are
   claimed; white-label and team seats are labelled Planned. */
export default function AgenciesPage() {
  return (
    <PageShell
      eyebrow="for agencies"
      title="Prove AI visibility work to every client"
      subtitle="Scan a prospect before the call — then track each client and show before-and-after."
      actions={<HeroActions />}
      visual={<HeroStage main={<PortfolioBoard />} />}
      wide
      closingTitle="Scan your next prospect free."
      closingSub={`Any domain, ${FACTS.scanTime}. Bring the answer to your first call.`}
    >
      <Section index="01" label="The agency loop" flush>
        <SectionHeader align="center" title="Pitch. Deliver. Report. Prove." sub="One loop for every client, in one free account." />
        <LoopStrip />
      </Section>

      <Section index="02" label="How it works">
        <FeatureRows
          rows={[
            {
              id: "pitch",
              tag: "01 · pitch",
              title: "Open the call with their AI answer",
              text: "Scan a prospect's site before you meet. Show who AI names instead, and the pages it read.",
              visual: <AnswerFragment q={0} />,
              spec: [
                ["How", "Pick “A client” in the scan and enter their domain."],
                ["Time", `${FACTS.scanTime.charAt(0).toUpperCase()}${FACTS.scanTime.slice(1)}, on a free account.`],
              ],
            },
            {
              id: "deliver",
              tag: "02 · deliver",
              title: "Every client in one list",
              text: "Each brand gets its own dashboard. The list puts the ones that need you first: lost sources, old scans, open fixes.",
              visual: <ScheduleBoard />,
              spec: [
                ["Re-checks", "Weekly, for each brand you switch on."],
                ["You get", "Score, rank, change and open fixes per client."],
              ],
            },
            {
              id: "report",
              tag: "03 · report",
              title: "Take the data to your client",
              text: "Export prompts and sources to CSV for your own deck or report.",
              visual: <ShareBoard />,
              spec: [
                ["Today", "CSV export of prompts and sources."],
                ["Planned", "Client report links with your logo and colours."],
              ],
            },
            {
              id: "prove",
              tag: "04 · prove",
              title: "Show what your work moved",
              text: "Each finished fix gets a dated before and after, next to how much answers vary anyway.",
              visual: <ProveFragment />,
              spec: [
                ["How we check", "The same frozen questions, before and after."],
                ["You get", "A results page per client."],
              ],
            },
          ]}
        />
      </Section>

      <Section index="03" label="Straight answer" note="what exists today">
        <SectionHeader title="What's built, and what isn't." className="mb-12" />
        <BuiltPlanned
          built={[
            "Scan any domain as a client",
            "A dashboard per brand, sorted by attention",
            "Weekly re-checks per brand",
            "CSV export of prompts and sources",
            "Ranked fixes with ready drafts",
            "A results record per client",
          ]}
          planned={["Client report links", "White-label reports", "Team seats"]}
          note={`${FACTS.price}: ${FACTS.priceDetail.toLowerCase()}.`}
        />
      </Section>

      <Section index="04" label="Up close">
        <CrossSell title="See each part up close." />
      </Section>

      <Section index="05" label="FAQ">
        <FaqBlock
          items={[
            {
              q: "Can I scan a prospect's site?",
              a: `Yes. Pick “A client” in the scan and enter any domain. It takes ${FACTS.scanTime} on a free account.`,
            },
            {
              q: "How many clients can I track?",
              a: "It's free while we build, with a fair-use limit of 20 scans a month across all brands. Weekly re-checks count, so about four brands on weekly checks fit. Re-checks pause if you don't sign in for 30 days.",
              link: { href: "/pricing", label: "See pricing" },
            },
            {
              q: "Can my client see the report?",
              a: "Not directly yet. Export prompts and sources to CSV and share them in your own report. Client report links and client logins are planned.",
            },
            {
              q: "Is it white-label?",
              a: "Not yet. White-label reports are planned. Today, reports show the Spotlit name.",
            },
            {
              q: "Does Spotlit read ChatGPT for my clients?",
              a: `Yes. Every answer comes from ${FACTS.engine}, asked as a new visitor. ${FACTS.notMeasured} Tell clients the same; it keeps your reporting honest.`,
            },
          ]}
        />
      </Section>
    </PageShell>
  );
}
