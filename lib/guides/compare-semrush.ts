import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "semrush",
  title: "Prominelle vs Semrush AI Visibility Toolkit: do you need the SEO giant?",
  seoTitle: "Prominelle vs Semrush AI Visibility Toolkit",
  description: "Semrush's AI toolkit costs $99 a month per domain, billed yearly. Prominelle starts at $29 monthly. See limits, AI engines, extra costs and screenshots side by side.",
  excerpt: "Semrush sells AI visibility as one more toolkit for SEO teams. Prominelle is a small tool for one job. Both track 25 questions on the entry plan, so the difference is everything around them.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle. Semrush facts come from its AI pricing page, its product page and its own knowledge base, read on ${CHECKED}. We did not test a paid Semrush AI account. We say below where Semrush is the better buy.`,
  verdict: [
    { label: "Choose Prominelle if", text: "You want to track your product in AI answers and get a list of fixes, without buying an SEO suite." },
    { label: "Choose Semrush if", text: "You already work in Semrush, or you want data on any brand and topic, not only your own questions." },
    { label: "Price", text: "Prominelle **$29 or $99**, paid monthly. Semrush AI toolkit **$99 per domain, billed yearly**." },
    { label: "Same on both", text: "25 tracked questions on the entry plan." },
    { label: "Free first look", text: "Prominelle: one scan, no card. Semrush: **no free trial** for this toolkit." },
  ],
  sections: [
    {
      id: "what-is-it",
      title: "First, what is the Semrush AI Visibility Toolkit?",
      blocks: [
        { t: "p", text: "Semrush is a large SEO platform. Its AI Visibility Toolkit is a separate product inside it. You can buy it alone or as part of a bundle called Semrush One. It has six parts: a visibility overview, competitor research, prompt research, brand performance, prompt tracking and an AI site audit." },
        { t: "p", text: "Two of those are different from what Prominelle does. **Prompt research** shows topics people ask AI about, with volume and difficulty. **Competitor research** works on any domain, right away. Semrush can do that because it keeps a big database of AI answers." },
        shot("semrush-visibility", "Semrush AI Visibility card with a score of 31 out of 100 and trend lines for ChatGPT, AI Mode and AI Overview", "How Semrush pictures its AI Visibility report. An illustration from its product page, December 30, 2026."),
        { t: "p", text: "Prominelle has no such database. It starts from your website, suggests the questions your buyers ask, and asks those in the real apps." },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs Semrush at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "Semrush AI Visibility Toolkit"], rows: [
          ["Price", "$29 (Pro) or $99 (Growth) a month", "$99 a month per domain"],
          ["Billing", "Monthly or yearly", "Listed price is billed yearly"],
          ["Tracked questions", "25 on Pro, 50 on Growth", "25. Add 50 for $60 a month"],
          ["Checks", "Weekly on Pro, daily on Growth", "Daily"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "ChatGPT, Google AI, Gemini, Perplexity"],
          ["Look up any brand", "No, only your brand and its rivals", "Yes, up to 300 queries a day"],
          ["Prompt research with volume", "No", "Yes"],
          ["Ranked fixes with drafts", "Yes", "Strategic recommendations in reports"],
          ["Before-and-after check", "Yes", "Daily trend for tracked prompts"],
          ["Site check", "Yes", "Up to 100 pages in this toolkit"],
          ["Second brand", "Growth covers 3", "$99 a month for each extra domain"],
          ["Extra people", "3 seats on Growth", "Paid extra"],
          ["SEO tools", "No", "Yes, in other plans or Semrush One"],
          ["Try it", "Free scan, no card", "No trial"],
        ] },
      ],
    },
    {
      id: "research",
      title: "Where Semrush is clearly stronger",
      blocks: [
        { t: "p", text: "If your question is “what do people ask AI in my market?”, Semrush can answer it and Prominelle cannot. You can type a rival's domain and see topics, mentions and sources without setting anything up." },
        shot("semrush-competitors", "Semrush competitor research card comparing three brands with a table of topics, mentions, difficulty and AI volume", "Semrush's competitor research, as illustrated on its product page on December 30, 2026."),
        { t: "p", text: "It is also the better choice if SEO is your main channel. Keywords, backlinks, rank tracking and AI answers in one login is worth something. You will not get that from us." },
        { t: "p", text: "One caution on volume numbers. AI companies do not publish how often a prompt is asked. Every tool's figure is an estimate, so use it to compare topics, not to forecast sales." },
      ],
    },
    {
      id: "action",
      title: "Where Prominelle is stronger",
      blocks: [
        { t: "p", text: "Semrush was built for people whose job is search. You get reports, and you decide what they mean. Prominelle was built for people whose job is something else." },
        { t: "p", text: "Each week it gives you a list in order. The first item might be “get on this list, AI cited it 20 times and you are not on it”, with the email written. When you finish, we ask the same questions again and show if AI names you more often." },
        shot("prominelle-fixes", "Prominelle ranked worklist with a drafted pitch, fix status and a before and after result", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "It also flags wrong facts. If ChatGPT gives an old price for your product, that shows up as something to fix. Read [how to correct wrong facts in ChatGPT](/blog/fix-wrong-chatgpt-facts) to see what that work looks like." },
      ],
    },
    {
      id: "cost",
      title: "What each one costs in real life",
      blocks: [
        shot("semrush-pricing", "Semrush AI Visibility Base plan at 99 dollars a month per domain, billed annually, with 25 custom prompts", "Semrush's AI plan on December 30, 2026. The small grey line says “billed annually”."),
        { t: "table", head: ["Situation", "Prominelle", "Semrush AI toolkit"], rows: [
          ["One product, 25 questions", "$29 a month", "$99 a month, paid for the year"],
          ["One product, 50 questions", "$99 a month, daily", "$159 a month (75 questions)"],
          ["Three products", "$99 a month", "$297 a month for brand reports on 3 domains"],
          ["You already pay for Semrush SEO", "$29 on top", "Look at Semrush One before adding a toolkit"],
        ] },
        { t: "p", text: "The Semrush rows add up its listed extras: $60 a month for 50 more prompts, and $99 a month for each extra domain. **Better at this: Prominelle**, unless you use the SEO tools too." },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["You run the product and the marketing", "You want tasks, not reports", "You have up to three products", "You want to pay monthly and stop any time"] },
          { name: "Semrush", domain: "semrush.com", points: ["Someone on your team lives in SEO tools", "You research topics and rivals every week", "You need Perplexity", "You report SEO and AI together"] },
        ] },
        { t: "callout", tone: "tip", title: "A cheap way to decide", text: "Semrush has no trial for this toolkit, and the price is yearly. So check your need first. A [free Prominelle scan](/scan) shows in one go if AI already names you. If it does, you may want Semrush's depth. If it does not, you need fixes." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How much is the Semrush AI Visibility Toolkit?", a: "$99 a month per domain, billed yearly, on its AI pricing page. It includes 25 tracked prompts. Fifty more prompts cost $60 a month and each extra domain costs $99 a month." },
          { q: "Does the Semrush AI toolkit have a free trial?", a: "No. Semrush's knowledge base says this toolkit has no free trial." },
          { q: "Is the AI toolkit included in a normal Semrush plan?", a: "Not in the classic SEO plans. It is sold on its own, or bundled in Semrush One, which includes 50, 100 or 200 tracked prompts depending on the plan." },
          { q: "Can Prominelle replace Semrush?", a: "No. Prominelle has no keyword, backlink or rank-tracking tools. It can replace the AI toolkit if you mainly want tracking and fixes for your own product." },
          { q: "Which one covers more AI apps?", a: "Semrush. It lists Perplexity, and Prominelle does not have it. Both cover ChatGPT, Google and Gemini." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("semrush", "prominelle"),
    { label: "Semrush knowledge base: AI Visibility Toolkit", href: "https://www.semrush.com/kb/1493-ai-visibility-toolkit", note: `limits, trial and add-on prices, read ${CHECKED}` },
    { label: "Semrush AI Visibility product page", href: "https://www.semrush.com/ai-seo/overview/", note: `read ${CHECKED}` },
  ],
  related: ["semrush-ai-toolkit-alternatives", "ai-visibility-tools-that-give-fixes", "track-brand-mentions-in-ai-search"],
};
