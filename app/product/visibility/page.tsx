import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import { AnswerFragment, RankFragment } from "@/components/site/fragments";
import { HeroActions, HeroStage, ProductBody } from "@/components/site/pages/product/ProductTemplate";
import { ChangesMini, NamedListMini, QuestionTable, RunsMini, ScoreMini, VisibilityBoard } from "@/components/site/pages/product/minis";
import { FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "AI visibility tracking — Spotlit",
  description:
    "See which SaaS tools ChatGPT names for your buyers' questions, your place on the shortlist against rival tools, and how it moves week to week. First scan free.",
};

/* Visibility — "who AI names, where you rank, what changed". Product
   template: components/site/pages/product/ProductTemplate.tsx. */
export default function VisibilityPage() {
  return (
    <PageShell
      eyebrow="visibility"
      title="See which tools ChatGPT recommends"
      subtitle="Your place on the shortlist against every rival tool, for the questions software buyers ask. Checked every week."
      actions={<HeroActions />}
      visual={<HeroStage main={<VisibilityBoard />} side={<RankFragment />} />}
      wide
      closingTitle="See where you rank in AI answers."
    >
      <ProductBody
        current="/product/visibility"
        beats="Who gets named. Where you rank. What changed."
        beatsSub="One score from your buying questions, and every number opens the answer behind it."
        bento={[
          {
            title: "See who gets named",
            line: "Every brand in each answer, in the order AI listed them.",
            caption: "One answer · 5 brands named",
            ui: <NamedListMini />,
          },
          {
            title: "Know your rank",
            line: "A score out of 100, and your place among rivals.",
            caption: "Visibility score",
            ui: <ScoreMini />,
          },
          {
            title: "Catch every move",
            line: "Weekly re-checks show what rose, fell or appeared.",
            caption: "What changed",
            ui: <ChangesMini />,
          },
          {
            title: "Trust the trend, not one answer",
            line: "Weekly re-checks ask the same questions, so one lucky answer isn't a win.",
            caption: "Same questions · week by week",
            ui: <RunsMini />,
          },
        ]}
        rowsTitle="Every number has an answer behind it."
        rows={[
          {
            tag: "answers",
            title: "Read the answer behind the score",
            text: "Open any question to see the full answer, the brands it named and the pages it read.",
            visual: <AnswerFragment q={2} />,
            spec: [
              ["How we check", `Each question goes to ${FACTS.engine}.`],
              ["You get", "The answer, brand order and every cited page."],
            ],
          },
          {
            tag: "questions",
            title: "See which questions you win",
            text: "Each buying question gets a row: who AI listed, where you landed, and how steady it is.",
            visual: <QuestionTable />,
            spec: [
              ["How we check", `We ask ${FACTS.questionsPerScan}, frozen so re-checks compare like with like.`],
              ["You get", "Your place per question, plus brands the answers keep naming."],
            ],
          },
        ]}
        faq={[
          {
            q: "Does Spotlit read ChatGPT?",
            a: `Yes. Spotlit asks your questions in ${FACTS.engine}, then reads who it names and which pages it cites. ${FACTS.notMeasured}`,
          },
          {
            q: "What is the visibility score?",
            a: "A 0–100 score from how often and how high you are named across your buying questions. A top-three place counts most. The question with your brand name in it is left out.",
          },
          {
            q: "How often is it re-checked?",
            a: "On Pro, your first brand is re-checked every week automatically, and you can switch weekly checks on for other brands. Re-checks count toward the fair-use limit.",
          },
          {
            q: "Why ask the same question more than once?",
            a: "AI answers change from run to run. Each scan asks every question once, then weekly re-checks ask again, so one answer is never read as a trend.",
          },
          {
            q: "What does it cost?",
            a: `${FACTS.price}. ${FACTS.priceDetail}.`,
            link: { href: "/pricing", label: "See pricing" },
          },
        ]}
      />
    </PageShell>
  );
}
