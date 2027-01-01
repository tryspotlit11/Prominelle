import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, toolSources } from "./tools";

const READ = "December 31, 2026";

export const guide: Guide = {
  base: "/compare",
  slug: "aiclicks",
  title: "Prominelle vs AIclicks: finished fixes or daily tracking with articles?",
  seoTitle: "Prominelle vs AIclicks: $29 or $59? (checked Dec 2026)",
  description: "AIclicks starts at $59 with 30 daily prompts, 3 AI apps and 5 articles. Prominelle starts at $29 with 25 weekly questions and drafted fixes. Both compared.",
  excerpt: "Both tools track AI answers and both write something for you. AIclicks gives you daily data and articles from $59. Prominelle gives you a ranked list of fixes from $29. Here is where each one wins.",
  category: "Comparison",
  cover: "fix",
  published: "2026-12-16",
  updated: "2026-12-31",
  author: AUTHOR,
  basis: `We make Prominelle. AIclicks facts come from its pricing page, read again on ${READ}. We did not run a paid AIclicks account, so we do not judge the quality of its articles or its data.`,
  verdict: [
    { label: "Choose AIclicks if", text: "You want daily numbers, Copilot or AI Overviews, or a steady supply of AI-written articles." },
    { label: "Choose Prominelle if", text: "You want to spend less and get the next job drafted, including emails to sites that leave you out." },
    { label: "Price", text: "AIclicks **$59, $189 or $499**. Prominelle **$29 or $99**. All monthly." },
    { label: "Watch out for", text: "AIclicks marks Claude, Perplexity and Grok as **API** in its plan table. Ask if those answers match what a person sees in the app." },
    { label: "Free first look", text: "AIclicks: 3-day trial, card needed. Prominelle: one full scan, no card." },
  ],
  sections: [
    {
      id: "table",
      title: "Prominelle vs AIclicks at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "AIclicks"], rows: [
          ["Starting price", "$29 a month (Pro)", "$59 a month (Starter)"],
          ["Next plan", "$99 a month (Growth)", "$189 a month (Pro)"],
          ["Tracked questions", "25 or 50", "30, 150 or 300"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "Choose 3, 4 or 6 from a list of 13"],
          ["Checks", "Weekly on Pro, daily on Growth", "Daily"],
          ["Answers a month, first plan", "About 325", "2,790 (its figure)"],
          ["Articles a month", "5 or 15", "5, 15 or 30"],
          ["Outreach drafts", "Yes, for pages that leave you out", "Not listed on the pricing page"],
          ["Before-and-after check per fix", "Yes", "Not listed on the pricing page"],
          ["Websites", "1 or 3 brands", "1 on Starter, unlimited from Pro"],
          ["Countries", "Any of 34", "1 on Starter, unlimited from Pro"],
          ["MCP", "Yes", "From Pro ($189)"],
          ["API", "No public API", "From Pro ($189)"],
          ["Try it", "Free scan, no card", "3 days, card needed"],
        ] },
        shot("aiclicks-pricing", "AIclicks Starter, Pro, Business and Enterprise plans compared", "AIclicks' plans on December 30, 2026. The prices were the same when we looked again a day later."),
      ],
    },
    {
      id: "apps",
      title: "Which AI apps do you get?",
      blocks: [
        { t: "p", text: "AIclicks has the longer list. You pick from ChatGPT, Gemini, Copilot, Google AI Overviews, AI Mode and Naver, plus Claude, Perplexity, Grok, DeepSeek, Mistral, Qwen and Meta. Starter lets you choose three." },
        { t: "p", text: "The second group has a small “API” label in its plan table. We read that as answers from the model's API and not from the app people use. That matters, because an API answer can name other brands. It is a fair question to ask before you pay." },
        { t: "p", text: "Prominelle covers three apps and you do not choose: ChatGPT, Google AI Mode and Gemini, asked in the real apps as a new visitor. **Better at this: AIclicks**, if your buyers use Copilot, Perplexity or Claude." },
      ],
    },
    {
      id: "work",
      title: "What happens after the chart",
      blocks: [
        shot("prominelle-fixes", "Prominelle worklist with drafts, statuses and a before and after comparison", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "AIclicks answers with content. Every plan has articles, and an agent called Clicky. If your plan is to publish often, that is a real strength." },
        { t: "p", text: "Prominelle starts one step earlier: what kind of work would help? Sometimes it is an article. Often it is an email to a list that names three rivals and not you, or a wrong price on your own profile. You get the draft for that job, and the same questions are asked again after it is live." },
        { t: "p", text: "**Better at this:** AIclicks for article volume, Prominelle for choosing the job and checking the result." },
      ],
    },
    {
      id: "cost",
      title: "What you really pay",
      blocks: [
        { t: "table", head: ["You need", "Prominelle", "AIclicks"], rows: [
          ["25 questions, one product", "$29, weekly", "$59, daily"],
          ["50 questions, daily", "$99", "$189 (room for 150)"],
          ["150 questions, daily", "Not available", "$189"],
          ["Three brands", "$99", "$189"],
          ["MCP for Claude or ChatGPT", "$29", "$189"],
        ] },
        { t: "p", text: "The pattern is simple. Small and weekly is cheaper with us. From about 60 daily questions, AIclicks is the better buy, because we stop at 50." },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "AIclicks", domain: "aiclicks.io", points: ["You track more than 50 questions", "You need Copilot, AI Overviews or Perplexity", "You publish many articles a month", "You want API access"] },
          { name: "Prominelle", domain: "prominelle.com", points: ["You have one product and little time", "You want outreach emails drafted too", "Weekly checks are enough", "You want to see a result before giving a card"] },
        ] },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How much does AIclicks cost?", a: "Starter is $59, Pro $189 and Business $499 a month with monthly billing. Enterprise is custom. The page lists up to 29% off for yearly billing." },
          { q: "Does AIclicks have a free plan?", a: "No. It has a 3-day trial that needs a card. If you do not cancel in time, the card is charged for the plan you picked." },
          { q: "Can I use both?", a: "You can, but most small teams should not pay for two trackers. Run one free scan and one trial in the same week and keep the one whose next step you would really do." },
        ] },
      ],
    },
  ],
  sources: [...toolSources("prominelle"), { label: "AIclicks pricing", href: "https://aiclicks.io/pricing", note: `read ${READ}` }, { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET }],
  related: ["ai-visibility-tools-that-give-fixes", "ai-visibility-tool-pricing", "searchable-alternatives"],
};
