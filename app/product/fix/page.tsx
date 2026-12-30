import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import { FixFragment, ProveFragment } from "@/components/site/fragments";
import { HeroActions, HeroStage, ProductBody } from "@/components/site/pages/product/ProductTemplate";
import { BeforeAfterMini, DraftMini, PlaybookCard, RankedFixMini, RecordCard, StatusMini } from "@/components/site/pages/product/minis";

export const metadata: Metadata = {
  title: "AI visibility fixes with proof — Prominelle",
  description:
    "See what to fix first to get named by AI, with the draft written for you. Ship it, then compare real AI answers before and after.",
};

/* Fix & Prove — "what to fix, why first, did it work". Product template:
   components/site/pages/product/ProductTemplate.tsx. */
export default function FixPage() {
  return (
    <PageShell
      eyebrow="improve"
      title="Ship AI visibility fixes. See what changes."
      subtitle="Prominelle lists what to do next, best first, with the draft written. After you ship, we compare real AI answers on the same buyer questions."
      actions={<HeroActions />}
      visual={<HeroStage main={<FixFragment />} side={<ProveFragment />} />}
      wide
      closingTitle="Get your first fixes free."
    >
      <ProductBody
        current="/product/fix"
        beats="What to fix. Why first. Did it work."
        beatsSub="Tracking shows where you stand. This is the part that comes after."
        bento={[
          {
            title: "Know what to do first",
            line: "Priorities come from gaps in your answers, cited pages, and site checks.",
            caption: "Worklist · top 3",
            ui: <RankedFixMini />,
          },
          {
            title: "Get a draft to send",
            line: "Each fix comes ready: a pitch email, a page draft, or a prompt for Cursor or Claude Code.",
            caption: "Draft",
            ui: <DraftMini />,
          },
          {
            title: "Track every fix",
            line: "Start a fix, ship it, and we check it is live before the clock starts.",
            caption: "Fixes by status",
            ui: <StatusMini />,
          },
          {
            title: "Read the before and after",
            line: "See how often AI named you on the same questions before and after a fix.",
            caption: "Answers naming you",
            ui: <BeforeAfterMini />,
          },
        ]}
        rowsTitle="From a gap to a result you can show."
        rows={[
          {
            tag: "worklist",
            title: "One list, ranked by impact",
            text: "Each fix names the page, says why it comes first, and hands you a draft to send.",
            visual: <PlaybookCard />,
            spec: [
              ["How we rank", "Questions affected, evidence, reach, and effort."],
              ["You get", "The reason and a ready draft for every fix."],
            ],
          },
          {
            tag: "proof",
            title: "Before and after, dated",
            text: "Mark the fix live, then review the receipt as repeat scans come in.",
            visual: <RecordCard />,
            spec: [
              ["How we check", "The same frozen questions, before and after the fix."],
              ["You get", "A dated receipt per fix, ready to show your team."],
            ],
          },
        ]}
        faq={[
          {
            q: "What kind of fixes does it suggest?",
            a: "You might get a draft to correct an outdated fact, improve a page, fix crawler access, or reach out to a site AI cites.",
          },
          {
            q: "How do you know a fix worked?",
            a: "We compare repeat scans on the same questions. The receipt shows a gain, a drop, no change, or too little data to tell. Other changes can influence the outcome.",
          },
          {
            q: "Does Prominelle do the fixes for me?",
            a: "It ranks the work and writes the drafts: pages, emails, replies and corrections. You check them, then send or publish. Finished pages can go to WordPress, Webflow, Framer, Wix, Shopify, Ghost, Next.js or Notion as drafts.",
          },
        ]}
      />
    </PageShell>
  );
}
