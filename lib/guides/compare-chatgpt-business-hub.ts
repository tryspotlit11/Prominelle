import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR, toolSources } from "./tools";

const READ = "December 31, 2026";

export const guide: Guide = {
  base: "/compare",
  slug: "chatgpt-business-hub",
  title: "ChatGPT Business Hub vs Prominelle: use both, for different jobs",
  seoTitle: "ChatGPT Business Hub vs an AI Visibility Tool (Dec 2026)",
  description: "Business Hub counts links to your site in ChatGPT. It does not show the questions, or who was named instead. What each one does, from OpenAI's own help page.",
  excerpt: "Business Hub is OpenAI's own place to manage your profile. Prominelle asks your buyers' questions and shows who wins them. One tells you how often you appeared. The other tells you where you did not.",
  category: "Comparison",
  cover: "answer",
  published: "2026-12-16",
  updated: "2026-12-31",
  author: AUTHOR,
  basis: `We make Prominelle. Business Hub facts come from OpenAI's help page and product page, read ${READ}. Our own profile is still waiting for its identity check, so we have not used the insights of an approved profile.`,
  verdict: [
    { label: "Do first", text: "Claim your profile in Business Hub. Everyone should. [Here is how](/blog/claim-your-business-on-chatgpt)." },
    { label: "Add a tracker if", text: "You need to know **which questions you lose** and who is named instead." },
    { label: "Stay with the hub if", text: "You are a local shop that mostly needs the right address, hours and products." },
    { label: "Do not compare", text: "The two “mention” numbers. They count different things." },
  ],
  sections: [
    {
      id: "table",
      title: "Business Hub vs Prominelle at a glance",
      blocks: [
        { t: "table", head: ["", "Business Hub", "Prominelle"], rows: [
          ["Made by", "OpenAI", "An independent company (us)"],
          ["Price", "No ads or paid plan needed to claim", "Free first scan, then $29 or $99 a month"],
          ["AI apps", "ChatGPT", "ChatGPT, Google AI Mode, Gemini"],
          ["Where the data is from", "What people really ask ChatGPT", "Questions you choose, asked in the real apps"],
          ["What a mention is", "A link to your site, or your offer in shopping", "Your name in the answer"],
          ["The questions", "Themes only", "Every question, with the full answer"],
          ["Competitors", "Not in the insights OpenAI describes", "Who was named instead, per question"],
          ["Pages AI used", "Not in the insights OpenAI describes", "Every cited page"],
          ["Website clicks from ChatGPT", "Yes", "No"],
          ["Edit your details in ChatGPT", "Yes", "No"],
          ["Next step", "Tips to complete your profile", "A ranked list with drafts, checked again after"],
          ["Export or API", "No", "MCP for Claude and ChatGPT, no public API"],
        ] },
        shot("openai-business-hub", "OpenAI's Businesses in ChatGPT page", `OpenAI's Business Hub page, ${READ}.`),
      ],
    },
    {
      id: "hub-better",
      title: "Where Business Hub is better",
      blocks: [
        { t: "list", items: [
          "**It is the real thing.** The counts come from real use of ChatGPT. Every outside tool, ours too, works from sample questions.",
          "**You can fix your details at the source.** No outside tool can do that.",
          "**It shows clicks.** You see how many people went to your website.",
          "**It can sell and answer.** Product feeds and a business agent are built in.",
        ] },
      ],
    },
    {
      id: "gap",
      title: "What it cannot show you",
      blocks: [
        { t: "p", text: "Say you sell help desk software. A buyer asks ChatGPT for the best help desk for a small team. It names five tools and not yours. Nothing happens in your Business Hub. You were not there, so there is nothing to count." },
        shot("prominelle-who-gets-named", "Prominelle report with each buyer question and the brands named", "Prominelle: each buyer question, and who was named. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "That missing answer is what a tracker is for. You see the question, the five names and the pages behind them. Then you know what to work on. **Better at this:** Prominelle, or [any other tracker](/blog/affordable-ai-visibility-tools)." },
      ],
    },
    {
      id: "together",
      title: "How to use them together",
      blocks: [
        { t: "steps", items: [
          { title: "Claim your profile", time: "this week", body: "Check every detail. Write down today's mentions and clicks." },
          { title: "Pick ten buyer questions", time: "this week", body: "Leave out your own name. Scan them, or ask each one by hand." },
          { title: "Fix one gap", time: "each week", body: "Take the question that matters most and work on one page behind it." },
          { title: "Look at both after a month", time: "next month", body: "Named on more of your questions? Clicks up in the hub? Good signs together, though neither proves the other." },
        ] },
      ],
    },
    {
      id: "choose",
      title: "Which do you need?",
      blocks: [
        { t: "choose", items: [
          { name: "Business Hub", domain: "openai.com", points: ["Your details in ChatGPT are wrong", "You sell products online or have a local shop", "You want to see real clicks", "You have no budget yet"] },
          { name: "Prominelle", domain: "prominelle.com", points: ["Buyers compare you with rivals", "You want to see lost questions", "You also care about Google AI Mode and Gemini", "You want the next fix drafted"] },
        ] },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Does Business Hub replace an AI visibility tool?", a: "No. It shows where you already appear. It does not list the questions where a competitor was named and you were not." },
          { q: "Why do my numbers differ between the two?", a: "OpenAI counts a link to your site. Most trackers count your name. An answer can have one without the other." },
          { q: "Does Business Hub show competitors?", a: "OpenAI's help page lists mentions, website clicks and discovery topics. It does not list competitors." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("prominelle"),
    { label: "OpenAI Help: setting up your business on ChatGPT", href: "https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt", note: `read ${READ}` },
    { label: "OpenAI: Businesses in ChatGPT", href: "https://openai.com/business/businesses-in-chatgpt/", note: `read ${READ}` },
  ],
  related: ["claim-your-business-on-chatgpt", "mentions-vs-citations", "affordable-ai-visibility-tools"],
};
