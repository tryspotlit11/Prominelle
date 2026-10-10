import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import { FixFragment, ProveFragment } from "@/components/site/fragments";
import { HeroActions, HeroStage, ProductBody } from "@/components/site/pages/product/ProductTemplate";
import { DraftMini, PlaybookCard, RankedFixMini, RecordCard, SpreadMini, StatusMini } from "@/components/site/pages/product/minis";
import { FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Fix AI visibility gaps and prove results — Spotlit",
  description:
    "A ranked worklist of pages to get listed on, with drafts ready to send, then dated before-and-after results from your re-scans.",
};

/* Fix & Prove — "what to fix, why first, did it work". Product template:
   components/site/pages/product/ProductTemplate.tsx. */
export default function FixPage() {
  return (
    <PageShell
      eyebrow="fix & prove"
      title="Fix the gaps, then prove it worked"
      subtitle="A ranked worklist of pages to get on first — then before-and-after numbers from your re-scans."
      actions={<HeroActions />}
      visual={<HeroStage main={<FixFragment />} side={<ProveFragment />} />}
      wide
      closingTitle="Get your first fix list free."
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
            line: "Each fix comes with a ready draft: a pitch, a post or code.",
            caption: "Draft",
            ui: <DraftMini />,
          },
          {
            title: "Track every fix",
            line: "Move each fix from to-do to done, per brand.",
            caption: "Fixes by status",
            ui: <StatusMini />,
          },
          {
            title: "Prove it, or don't",
            line: "Before and after, next to the run-to-run spread, so noise is never called a win.",
            caption: "Answers naming you",
            ui: <SpreadMini />,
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
            text: "Mark a fix done. The next re-scan records what changed, next to how much answers vary anyway.",
            visual: <RecordCard />,
            spec: [
              ["How we check", "The same frozen questions, before and after the fix."],
              ["You get", "A dated results record per brand, ready to show a client."],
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
            a: `We compare scans before and after the fix on the same questions, and show how much answers varied between runs. A change inside that spread is not called a result. ${FACTS.notMeasured}`,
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
