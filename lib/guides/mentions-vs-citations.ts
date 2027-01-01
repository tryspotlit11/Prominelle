import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { firstPick } from "@/lib/shortlists/first-pick";

const f = firstPick();

export const guide: Guide = {
  slug: "mentions-vs-citations",
  title: "Mentions, citations, visits, leads: what an AI visibility report measures",
  seoTitle: "AI Mentions vs Citations: What Each One Tells You",
  description: "A mention is your name in the answer. A citation is a link to your page. They need different work. With real examples and what ChatGPT Business Hub counts.",
  excerpt: "Being named in an AI answer, being linked as a source, getting a visit and getting a lead are four different things. Here is how to tell them apart, and what to do about each one.",
  category: "Explainer",
  cover: "rank",
  published: "2026-10-01",
  updated: "2026-12-31",
  author: { name: "Prominelle team", role: "Research & product" },
  basis: `Numbers come from ${f.answers} ChatGPT answers we saved in December 2026 (real app, logged out, United States). What Business Hub counts comes from OpenAI's help page, read December 31, 2026.`,
  verdict: [
    { label: "Mention", text: "Your **name** is in the answer. This is what the buyer reads." },
    { label: "Citation", text: "Your **page** is linked as a source. The brand named can still be someone else." },
    { label: "Look at first", text: "Mentions, on questions that do not contain your name." },
    { label: "Careful", text: "ChatGPT's own Business Hub uses the word “mention” for something else. More on that below." },
  ],
  sections: [
    {
      id: "four-different-things",
      title: "Four different things",
      blocks: [
        { t: "table", head: ["What happened", "What it means", "Where you see it"], rows: [
          ["**Mention**", "The answer says your brand name", "In the answer. An AI visibility tool counts it for you."],
          ["**Citation**", "The answer links to one of your pages", "In the Sources list. An AI visibility tool counts it for you."],
          ["**Visit**", "Someone clicks through to your site", "Your website analytics"],
          ["**Lead**", "That visitor signs up, books a call or buys", "Your CRM or sign-up form"],
        ] },
        { t: "p", text: "The first two happen inside the AI app. The last two happen on your site. No visibility tool can see all four, Prominelle included." },
      ],
    },
    {
      id: "the-four-cases",
      title: "Named, linked, both or neither",
      blocks: [
        { t: "p", text: "This is the useful part. Look at one answer and find your row." },
        { t: "table", head: ["Your case", "What it tells you", "What to do"], rows: [
          ["Named, not linked", "Other people's pages are carrying you.", "Look after those pages. Check that your price and description there are right."],
          ["Linked, not named", "AI finds your page useful, but it does not send buyers to you.", "Say on that page what you sell and who it is for."],
          ["Both", "A strong place to be.", "Keep the page up to date and check monthly."],
          ["Neither", "You are not in this conversation yet.", "Open the sources and see [which pages you could get on](/blog/get-on-the-pages-ai-cites)."],
        ] },
        { t: "p", text: `In our ${f.answers} answers, a named tool usually had its own website close by: linked in the answer or found in the search in ${f.ownShare}% of cases (${f.own} of ${f.mentions}). So “named, but my site is nowhere” is unusual, and worth a look at whether AI can [reach your site](/tools/ai-crawler-check).` },
        shot("chatgpt-sources-panel", "ChatGPT's Sources panel with the pages used for an answer", "The Sources panel is where citations live. ChatGPT, December 30, 2026."),
      ],
    },
    {
      id: "business-hub",
      title: "Why Business Hub shows a different number",
      blocks: [
        { t: "p", text: "OpenAI's Business Hub also reports “mentions”, but it means something else. For an online business, OpenAI counts a mention when ChatGPT **links to or cites your website**, or shows your offer in shopping results. It says plainly that your brand name alone does not count." },
        { t: "table", head: ["", "Business Hub “mention”", "“Mention” in most visibility tools"], rows: [
          ["Your name in the answer, no link", "Not counted", "Counted"],
          ["Your site linked, name not in the text", "Counted", "Counted as a citation"],
          ["Which questions", "Everything people ask. You only see themes, never the questions.", "The questions you picked, with the full answer"],
          ["Who was named instead", "Not listed among its insights", "Shown"],
        ] },
        { t: "p", text: "So the two numbers will not match, and neither is wrong. [Claim your profile](/blog/claim-your-business-on-chatgpt) to get OpenAI's number, and use tracked questions to see where you lose. [What each one shows](/compare/chatgpt-business-hub), side by side." },
      ],
    },
    {
      id: "one-answer-is-not-a-score",
      title: "Why one answer is not a score",
      blocks: [
        { t: "p", text: `Ask twice and the answer changes. In our data, the tool named first changed in ${f.changed} of ${f.topics.length} categories, and ${f.onlySometimes} of ${f.tools} tools were named in some answers but not all.` },
        { t: "list", items: [
          "**Use a share.** “Named in 4 of 6 answers” says more than “yes”.",
          "**Do not celebrate a rank.** First today can be third tomorrow. [See how often it moves](/research/chatgpt-first-pick).",
          "**Keep the questions the same.** New wording is a new test.",
          "**Leave out questions with your name in them.** You will almost always be mentioned there, and it tells you nothing about new buyers.",
        ] },
      ],
    },
    {
      id: "visits-and-leads",
      title: "How to see visits and leads",
      blocks: [
        { t: "steps", items: [
          { title: "Look for AI traffic", body: "In your analytics, filter the source for `chatgpt.com`, `gemini.google.com` and `perplexity.ai`." },
          { title: "Ask new customers", body: "Add “How did you hear about us?” to your sign-up. Many people read an AI answer and then type your name into Google, so analytics misses them." },
          { title: "Keep the numbers apart", body: "Put mentions, visits and leads on three lines. Do not turn a mention into a dollar figure." },
        ] },
      ],
    },
    {
      id: "questions",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Which matters more, a mention or a citation?", a: "For being chosen, the mention, because that is what the buyer reads. A citation can bring a click. Track both, and keep them as two numbers." },
          { q: "Can a tool tell me how many customers AI sent me?", a: "No. It shows what the answers say. Visits and customers are in your own analytics and sign-ups." },
          { q: "How many answers do I need?", a: "At least three per question to start. More is better, because a rate from two answers can only be 0%, 50% or 100%." },
          { q: "Does a mention always help?", a: "No. Read the sentence. Being named as “expensive” or with an old price is a mention too. Here is [how to fix wrong facts](/blog/fix-wrong-chatgpt-facts)." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "First named tool in 88 ChatGPT answers", href: "/research/chatgpt-first-pick", note: "our data" },
    { label: "OpenAI: setting up your business on ChatGPT", href: "https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt", note: "read December 31, 2026" },
    { label: "How Prominelle collects answers", href: "/method" },
  ],
  related: ["claim-your-business-on-chatgpt", "how-ai-picks-brands", "see-which-websites-chatgpt-cites"],
};
