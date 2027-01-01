import type { Metadata } from "next";
import Section, { SectionHeader } from "@/components/site/Section";
import FeaturePage from "@/components/site/pages/product/FeaturePage";
import { OtherTrackers } from "@/components/site/pages/trackers/EngineTracker";
import { COUNTRY_COUNT } from "@/lib/plan-copy";
import { FACTS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "AI Visibility Tracking for ChatGPT, AI Mode and Gemini",
  description:
    "See who ChatGPT, Google AI Mode and Gemini recommend for your buyers' questions, where your brand stands against competitors, and what changes. First scan free.",
  alternates: { canonical: "/product/visibility" },
};

/* Visibility: who AI names, where you rank, what changed.
   Layout: components/site/pages/product/FeaturePage.tsx. */
export default function VisibilityPage() {
  return (
    <FeaturePage
      path="/product/visibility"
      name="Visibility"
      title="See who AI recommends"
      subtitle="Prominelle asks ChatGPT, Google AI Mode and Gemini the questions your buyers ask. You see how often they name you, and who they name instead."
      hero="overview"
      closingTitle="See how often AI names you."
      what={{
        title: "What is AI visibility?",
        text: [
          "AI visibility is how often AI apps name your brand when buyers ask a question you want to win. If ChatGPT names you in 7 of 10 answers, your visibility is 70%.",
          "Prominelle measures it from real answers in the real apps. Every number opens the answer behind it.",
        ],
        facts: [
          ["AI apps", "ChatGPT, Google AI Mode and Gemini"],
          ["Questions", "Up to 25 in each scan"],
          ["Checks", "Every week on Pro, every day on Growth"],
          ["Countries", `Any of ${COUNTRY_COUNT}, or global`],
        ],
      }}
      featuresTitle="Everything you need to know where you stand"
      features={[
        {
          id: "questions",
          nav: "Questions",
          size: "full",
          shot: "card-prompts",
          title: "Questions your buyers really ask",
          text: "We read your website and write them for you. Each row shows your place in the answer and who else AI ranked.",
          points: ["Change, add or remove any question", "See the topics where you lose", "The same questions every time, so a change is a real change"],
        },
        {
          id: "answers",
          nav: "Real answers",
          size: "half",
          shot: "answer",
          title: "Read the full answer",
          text: "Open any question and read what the AI said, word for word, with every brand marked.",
        },
        {
          id: "rank",
          nav: "Your rank",
          size: "half",
          shot: "card-ranking",
          title: "Your rank in the market",
          text: "Your place among every brand AI names, by visibility, share of voice or position.",
        },
        {
          id: "competitors",
          nav: "Competitors",
          size: "full",
          shot: "card-table",
          title: "You against every rival",
          text: "One table shows who is ahead, who is growing and where each one wins.",
          points: ["Rivals you add, plus new ones AI names", "Share of voice, position and citations", "The change since your last scan"],
        },
        {
          id: "trend",
          nav: "Changes",
          size: "half",
          shot: "card-trend",
          title: "Watch it change",
          text: "See your line next to your top five rivals after every check.",
        },
        {
          id: "radar",
          nav: "AI Radar",
          size: "half",
          shot: "card-radar",
          title: "See who is closest to the answer",
          text: "The nearer a brand sits to the middle, the more often and higher AI names it.",
        },
        {
          id: "sentiment",
          nav: "Sentiment",
          size: "full",
          shot: "card-sentiment",
          title: "How AI talks about you",
          text: "What AI praises, what it warns about, and how your score compares with rivals.",
          points: ["Grouped by theme, in AI's own words", "See which answers said it", "Turn a wrong claim into a fix"],
        },
      ]}
      also={[
        ["Three AIs, one view", "Switch between ChatGPT, Google AI Mode and Gemini on every page."],
        ["Email when it moves", "A short email after your checks, with what went up or down."],
        ["Share a report", "One link that anyone can open. Turn it off any time."],
        ["Country by country", "See the answers people get where you sell."],
        ["Export", "Download prompts and sources as CSV."],
        ["Ask AI", "Ask “why did we drop?” and get an answer from your own data."],
      ]}
      faq={[
        {
          q: "Which AI apps does Prominelle track?",
          a: `Prominelle asks your questions in ${FACTS.engine}, then reads who it names and which pages it cites. ${FACTS.notMeasured}`,
        },
        {
          q: "How is the visibility rate counted?",
          a: "It is the share of answers that name your brand, across your buying questions. The question with your own brand name in it is left out, because AI always names you there.",
        },
        {
          q: "How often is it checked?",
          a: "Every week on Pro and every day on Growth, with the same questions each time. You can also start a check yourself. Every check counts toward your monthly scans.",
        },
        {
          q: "AI answers change all the time. Can I trust one scan?",
          a: "One answer can be luck. That is why Prominelle asks the same questions in every check and shows the trend, not only the last answer.",
        },
        { q: "What does it cost?", a: `${FACTS.price}. ${FACTS.priceDetail}.`, link: { href: "/pricing", label: "See pricing" } },
      ]}
    >
      <Section>
        <SectionHeader title="Each AI chooses in its own way" sub="See what each one reads and how to improve there." />
        <div className="mt-10"><OtherTrackers /></div>
      </Section>
    </FeaturePage>
  );
}
