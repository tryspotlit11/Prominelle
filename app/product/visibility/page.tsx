import type { Metadata } from "next";
import PageShell from "@/components/page/PageShell";
import { AnswerFragment, RankFragment } from "@/components/site/fragments";
import { HeroActions, HeroStage, ProductBody } from "@/components/site/pages/product/ProductTemplate";
import { ChangesMini, NamedListMini, QuestionTable, RunsMini, ScoreMini, VisibilityBoard } from "@/components/site/pages/product/minis";
import { FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "AI visibility tracking for ChatGPT, AI Mode and Gemini — Prominelle",
  description:
    "See who ChatGPT, Google AI Mode and Gemini recommend for your buyers' questions, where your brand stands against competitors, and what changes. First scan free.",
};

/* Visibility — "who AI names, where you rank, what changed". Product
   template: components/site/pages/product/ProductTemplate.tsx. */
export default function VisibilityPage() {
  return (
    <PageShell
      eyebrow="visibility"
      title="See who AI recommends"
      subtitle="Track how often ChatGPT, Google AI Mode and Gemini name you and your competitors on the questions buyers ask. Every week on Pro, every day on Growth."
      actions={<HeroActions />}
      visual={<HeroStage main={<VisibilityBoard />} side={<RankFragment />} />}
      wide
      closingTitle="See how often AI names you."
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
            line: "Regular re-checks show what rose, fell or appeared.",
            caption: "What changed",
            ui: <ChangesMini />,
          },
          {
            title: "Trust the trend, not one answer",
            line: "Every re-check asks the same questions, so one lucky answer isn't a win.",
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
            q: "Which AI apps does Prominelle read?",
            a: `Prominelle asks your questions in ${FACTS.engine}, then reads who it names and which pages it cites. ${FACTS.notMeasured}`,
          },
          {
            q: "What is the visibility score?",
            a: "A 0–100 score from how often and how high you are named across your buying questions. A top-three place counts most. The question with your brand name in it is left out.",
          },
          {
            q: "How often is it re-checked?",
            a: "Every week on Pro, every day on Growth, with the same questions each time. You can also run a check yourself. Every check counts toward your monthly scans.",
          },
          {
            q: "Why ask the same question more than once?",
            a: "AI answers change from run to run. Each scan asks every question once, then each re-check asks again, so one answer is never read as a trend.",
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
