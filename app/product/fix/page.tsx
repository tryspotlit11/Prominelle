import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import { FixFragment, ProveFragment } from "@/components/site/fragments";
import { HeroActions, HeroStage, ProductBody } from "@/components/site/pages/product/ProductTemplate";
import { BeforeAfterMini, DraftMini, PlaybookCard, RankedFixMini, RecordCard, StatusMini } from "@/components/site/pages/product/minis";
import { FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Weekly AI visibility fixes for SaaS, with proof — Spotlit",
  description:
    "Every week, 3 fixes ranked by impact and drafted for you: a pitch email, a page, or a prompt for Cursor or Claude Code. Then a before-and-after receipt from the real ChatGPT app.",
};

/* Fix & Prove — "what to fix, why first, did it work". Product template:
   components/site/pages/product/ProductTemplate.tsx. */
export default function FixPage() {
  return (
    <PageShell
      eyebrow="fix & prove"
      title="3 fixes a week. Proof each one worked."
      subtitle="Ranked by impact and drafted for you. You ship them; we re-ask ChatGPT and show what changed."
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
            line: "Fixes ranked by how much AI relies on the page you're missing from.",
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
            title: "Prove it, or don't",
            line: "Before and after on the same questions. We show what changed, not why.",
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
              ["How we rank", "Gap sites by gap score first, then AI crawler access, then outreach and posts."],
              ["You get", "The reason and a ready draft for every fix."],
            ],
          },
          {
            tag: "proof",
            title: "Before and after, dated",
            text: "Mark a fix done. The next re-scan records what changed on the same questions.",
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
            a: "Mostly getting listed on the pages AI cites that skip you, with a pitch or post to send. Also crawler access, structured data and an llms.txt file, with the code written for you.",
          },
          {
            q: "Do llms.txt and structured data make AI name you?",
            a: "There's no good evidence they do on their own, so we rank them below getting onto cited pages. They're cheap, tidy fixes, not proven levers.",
          },
          {
            q: "How do you know a fix worked?",
            a: `We compare scans before and after the fix on the same questions. Answers vary anyway, so read the change over several weeks, and we don't claim what caused it. ${FACTS.notMeasured}`,
          },
          {
            q: "Does Spotlit do the fixes for me?",
            a: "Not yet. It ranks the work and writes the drafts; you or your team send and publish them.",
          },
        ]}
      />
    </PageShell>
  );
}
