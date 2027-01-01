import type { Guide } from "@/lib/docs/types";
import { ENGINE_STUDY as d, ENGINE_STUDY_PATH, engineData } from "@/lib/engine-study";
import { shot } from "./shots";
import { AUTHOR } from "./tools";

const c = engineData("chatgpt");
const a = engineData("google_ai_mode");
const g = engineData("gemini");
const READ = "Read January 2, 2027";
const SPARK = "https://sparktoro.com/blog/new-research-ais-are-highly-inconsistent-when-recommending-brands-or-products-marketers-should-take-care-when-tracking-ai-visibility/";

export const guide: Guide = {
  slug: "how-often-to-check-ai-visibility",
  title: "How often should you check your AI visibility? What repeated answers show",
  seoTitle: "How Often to Check AI Visibility: Daily, Weekly or Monthly?",
  description: "Weekly is enough for most small teams. We asked three AI apps the same questions again and again. See how much changes, and how many answers you need.",
  excerpt: `For most small teams, once a week is enough. One check is never enough: when we asked ChatGPT the same question again, only ${c.sameTools}% of the tools stayed the same on average. Look at a month of answers before you decide anything.`,
  category: "Research",
  cover: "trend",
  published: "2027-01-02",
  author: AUTHOR,
  basis: `${d.answers} saved answers from ChatGPT, Google AI Mode and Gemini to the same ${d.questions} questions, December 21, 2026 to January 1, 2027, and SparkToro's study of 2,961 answers. We sell weekly and daily checks, so we also say below when you need neither.`,
  verdict: [
    { label: "Most small teams", text: "Once a week, the same questions, for at least four weeks." },
    { label: "Daily", text: "Only if you publish or get new mentions often, and someone will read the numbers." },
    { label: "By hand", text: "Once a month is fine at the start. Ask each question five times." },
    { label: "Never", text: "Decide from one answer. Good or bad, it can be luck." },
  ],
  sections: [
    {
      id: "how-much-changes",
      title: "How much does an AI answer change?",
      blocks: [
        shot("same-question-again", "Chart of how much stays the same when the same question is asked again in ChatGPT, Google AI Mode and Gemini", `Average overlap between two answers to the same question, from ${d.answers} answers.`),
        { t: "p", text: `The brands are steadier than the websites. In Gemini, ${g.sameTools}% of the tools stayed, but only ${g.sameSites}% of the websites. So do not panic when a source disappears for a week.` },
        { t: "p", text: `SparkToro saw the same thing on a larger scale. Volunteers ran 12 questions 2,961 times. The chance of getting [the same list of brands twice](${SPARK}) was below 1 in 100.` },
      ],
    },
    {
      id: "how-many",
      title: "How many answers do you need?",
      blocks: [
        { t: "p", text: "Think of a coin. Ten throws can give seven heads. That does not make it a bad coin. This table shows how far a score can be off by luck alone, if you are really named in half of all answers." },
        { t: "table", head: ["Answers you count", "A real 50% can look like", "Good for"], rows: [
          ["1", "0% or 100%", "Nothing"],
          ["10", "About 20% to 80%", "A first idea"],
          ["25", "About 30% to 70%", "Seeing if you exist at all"],
          ["100", "About 40% to 60%", "Seeing a real change"],
          ["400", "About 45% to 55%", "Seeing a small change"],
        ] },
        { t: "callout", tone: "note", title: "How we got these numbers", text: "This is the normal 95% margin for a yes-or-no count. Real answers to the same question are a bit alike, so your true margin is somewhat wider." },
        { t: "p", text: "With 25 questions checked weekly, you have 100 answers per app after four weeks. That is why we say to wait a month." },
      ],
    },
    {
      id: "daily-weekly-monthly",
      title: "Daily, weekly or monthly?",
      blocks: [
        { t: "table", head: ["", "Choose it when", "The problem"], rows: [
          ["**Monthly, by hand**", "You are just starting, or you have five questions", "Slow to show a change"],
          ["**Weekly**", "You work on visibility a few hours a week", "One week can still be noisy"],
          ["**Daily**", "You ship something most weeks, or follow several brands", "Costs more, and tempts you to react to noise"],
        ] },
        { t: "p", text: "Check more often for a short time after something big: a launch, a new name, a new price, or a place on an important list." },
      ],
    },
    {
      id: "routine",
      title: "A simple weekly routine",
      blocks: [
        { t: "steps", items: [
          { title: "Keep the questions the same", time: "0 minutes", body: "If you change the words, you cannot compare. Add new questions next to the old ones." },
          { title: "Look at each app alone", time: "5 minutes", body: `The apps do not agree. [In our study](${ENGINE_STUDY_PATH}), ${d.brandSpread.one}% of the tools named in a side-by-side check came from one app only.` },
          { title: "Write down the share, not the place", time: "5 minutes", body: "“Named in 6 of 25” tells you more than “third place on Tuesday”." },
          { title: "Note what you did", time: "2 minutes", body: "New page, new mention, new price. Without dates you will never know what helped." },
          { title: "Decide once a month", time: "20 minutes", body: "Compare four weeks with the four weeks before. Then choose one thing to fix." },
        ] },
      ],
    },
    {
      id: "when-to-worry",
      title: "When is a drop real?",
      blocks: [
        { t: "list", items: [
          "It lasts **two or more weeks**, not one day.",
          "It shows in **several questions**, not just one.",
          "Your competitors did not fall at the same time. If all of you fell, the app changed.",
          "A page that used to name you is gone, or was rewritten without you.",
        ] },
        { t: "p", text: "If two of these are true, start with the pages. See [how to find the pages AI uses](/blog/see-which-websites-chatgpt-cites)." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Is it enough to check once?", a: "Once shows if you have a big problem, such as never being named. It cannot show if you are improving." },
          { q: "How long until a change shows up?", a: "There is no fixed time. Compare at least four weeks before and after." },
          { q: "Should I check all three apps?", a: `Yes, if you can. In our study ChatGPT and Google AI Mode shared only ${d.pairs["chatgpt|google_ai_mode"].brandOverlap}% of the brands they named.` },
          { q: "What is a good score?", a: "It depends on your market. We published [real numbers for 17 software categories](/research/ai-visibility-benchmarks)." },
          { q: "How steady is Google AI Mode?", a: `It was the least steady for brands. ${a.sameTools}% of the tools stayed when we asked again.` },
        ] },
      ],
    },
  ],
  sources: [
    { label: "SparkToro: AIs are highly inconsistent when recommending brands", href: SPARK, note: `January 27, 2026. ${READ}` },
    { label: "Prominelle: ChatGPT vs Gemini vs Google AI Mode", href: ENGINE_STUDY_PATH, note: `Our data, ${d.answers} answers` },
  ],
  related: ["what-is-geo", "track-brand-mentions-in-ai-search", "measure-customers-from-chatgpt"],
};
