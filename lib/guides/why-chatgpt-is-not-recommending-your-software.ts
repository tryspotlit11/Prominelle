import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR, CHECKED } from "./tools";

export const guide: Guide = {
  slug: "why-chatgpt-is-not-recommending-your-software",
  title: "Why is ChatGPT not recommending your software?",
  seoTitle: "Why ChatGPT is not recommending your software (7 checks)",
  description: "Seven checks to find out why ChatGPT recommends competitors and not your software, in the right order, with real data from 83 answers and a fix for each cause.",
  excerpt: "There is usually one main reason, and you can find it in about half an hour. Work through these seven checks in order and stop at the first one that fails.",
  category: "How-to",
  cover: "answer",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We use our study of 83 ChatGPT answers to 16 software questions (US, December 15 to 25, 2026), OpenAI's own documentation and one live test on ${CHECKED}. Nobody outside OpenAI knows the full recipe, so we separate what is documented from what we measured.`,
  verdict: [
    { label: "Short answer", text: "Most likely, the pages ChatGPT reads for that question do not mention you. Getting onto them matters more than editing your home page." },
    { label: "Check first", text: "Can ChatGPT read your site at all? That takes two minutes and rules out the worst case." },
    { label: "Our own position", text: "ChatGPT did not name us in any of our tracked buyer questions either. We are working through this same list." },
  ],
  sections: [
    {
      id: "what-chatgpt-says",
      title: "What ChatGPT says when you ask it",
      blocks: [
        { t: "p", text: "We asked ChatGPT the question directly. It gave seven reasons: low online visibility, weak SEO, few reviews by others, no comparison content, unclear positioning, little brand recognition and few trusted mentions." },
        shot("chatgpt-why-not-recommended", "ChatGPT answer listing reasons why it may not recommend a software product", "ChatGPT's own answer on December 30, 2026. A fair list, but it does not tell you which reason is yours."),
        { t: "p", text: "None of that is wrong. But seven reasons are not a plan. ChatGPT also cannot see why it left you out. So test it, in this order." },
      ],
    },
    {
      id: "check-1",
      title: "Check 1. Can ChatGPT read your website?",
      time: "2 minutes",
      blocks: [
        { t: "p", text: "OpenAI says that sites which block its OAI-SearchBot crawler are not shown in ChatGPT's search answers. They may still appear as a plain link. Blocks often happen by accident, through a security setting or an old robots.txt." },
        shot("prominelle-crawler-check", "Crawler check result showing that all six AI crawlers can reach the website", "Our [free AI crawler check](/tools/ai-crawler-check) on our own site. December 30, 2026."),
        { t: "p", text: "Also open your page with JavaScript turned off. If the price and the description vanish, many crawlers will not see them." },
        { t: "callout", tone: "tip", title: "If this fails", text: "Allow OAI-SearchBot in robots.txt and in your firewall. OpenAI says it takes about 24 hours. Then start again from check 2." },
      ],
    },
    {
      id: "check-2",
      title: "Check 2. Does ChatGPT know what you are?",
      time: "3 minutes",
      blocks: [
        { t: "copy", title: "Ask in a logged-out chat", text: "What is [product] ([yourdomain.com]), who is it for, and how much does it cost?" },
        { t: "p", text: "Compare the answer with your site. If it gets your category wrong, it will never think of you for the right question. If it mixes you up with another company, fix that before anything else. The steps are in [how to fix wrong facts](/blog/fix-wrong-chatgpt-facts). You can also [claim your business on ChatGPT](/blog/claim-your-business-on-chatgpt)." },
      ],
    },
    {
      id: "check-3",
      title: "Check 3. Are you asking the right question?",
      time: "5 minutes",
      blocks: [
        { t: "p", text: "“Best CRM” will name the giants. A young product can win a narrower question long before that one. Ask the same thing at three sizes:" },
        { t: "table", head: ["Question", "Who usually wins"], rows: [
          ["Best CRM software", "The largest brands"],
          ["Best CRM for a small sales team", "Known mid-size tools"],
          ["Best CRM for a two-person recruiting agency", "Whoever is described that way somewhere"],
        ] },
        { t: "p", text: "If you appear on the narrow question and not the wide one, nothing is broken. You are early. Build out from where you already win." },
      ],
    },
    {
      id: "check-4",
      title: "Check 4. Are you on the pages it reads?",
      time: "10 minutes",
      blocks: [
        { t: "p", text: "This is the big one. For a buyer question, ChatGPT usually searches, opens a few pages and builds its list from them. If those pages leave you out, the answer does too." },
        shot("chatgpt-sources-panel", "ChatGPT sources panel listing the web pages used for a software recommendation", "The Sources panel for a B2B SaaS question. December 30, 2026."),
        { t: "stats", items: [
          { value: "131 of 152", label: "pages ChatGPT cited had “best” or “top” in the title" },
          { value: "119", label: "different websites were behind those 152 pages" },
          { value: "42%", label: "of the sites we could date were registered in 2026" },
        ] },
        { t: "p", text: "Those numbers are from [our study of 83 answers](/research/chatgpt-software-picks). Two things surprised us. Not one of the answers cited Reddit, G2 or Capterra. And many cited sites were small and new. So you may not need a famous publication. You need the page that ChatGPT already opens." },
        { t: "p", text: "Do this: ask your five best questions, open the sources, and count how many of the pages mention you. Zero is your answer to why." },
        { t: "callout", tone: "tip", title: "If this fails", text: "Ask to be added to those pages, with a reason their readers would care about. Here is [how to get on the pages AI cites](/blog/get-on-the-pages-ai-cites)." },
      ],
    },
    {
      id: "check-5",
      title: "Check 5. Does your own page answer the question?",
      time: "5 minutes",
      blocks: [
        { t: "p", text: "Vendor pages get cited too. Ahrefs compared pages ChatGPT cited with pages it found and skipped. 54% of the cited pages had a passage that answered the question directly, against 22% of the skipped ones." },
        { t: "p", text: "Look at your site and see if one page says, in plain words: what you are, who you are for, what you cost, and what you are better and worse at than the usual choice. If the answer is spread over four pages, write the one page." },
      ],
    },
    {
      id: "check-6",
      title: "Check 6. Does anyone else say it?",
      time: "5 minutes",
      blocks: [
        { t: "p", text: "Search for your product name without your own domain. Count the pages by other people that say what it does. If there are fewer than five, that is likely part of the problem." },
        { t: "p", text: "Writing your own “best tools” list with you at number one is the popular shortcut. Ahrefs tested it over 34 pages. It helped a new brand get mentioned, barely moved a known one, and even when AI cited the page it left the brand out 43% of the time. It is a small push, not a plan." },
      ],
    },
    {
      id: "check-7",
      title: "Check 7. Did you just have bad luck?",
      time: "5 minutes",
      blocks: [
        { t: "p", text: "Answers vary. In our study, about 80% of the tools stayed the same when we asked again, but only 31% of the cited pages did. Never judge from one answer. Ask three times on different days and count. A [ChatGPT rank tracker](/chatgpt-rank-tracker) can do the counting." },
        { t: "p", text: "Also use a logged-out window. ChatGPT can use your memory and past chats, so your own account may flatter you." },
      ],
    },
    {
      id: "plan",
      title: "What to do with the result",
      blocks: [
        { t: "table", head: ["First check that failed", "Do this week", "When to look again"], rows: [
          ["1. Cannot be read", "Open robots.txt and firewall to OAI-SearchBot", "2 days"],
          ["2. Wrong facts", "Fix your pages and the source page", "1 to 4 weeks"],
          ["3. Question too wide", "Pick five narrower questions", "Now"],
          ["4. Not on the pages", "Contact the three most-cited pages", "2 to 6 weeks"],
          ["5. No clear page", "Write one page that answers the question", "2 to 6 weeks"],
          ["6. Nobody mentions you", "Reviews, partners, guest posts, honest directories", "1 to 3 months"],
          ["7. It varies", "Keep tracking weekly", "4 weeks"],
        ] },
        { t: "p", text: "The time ranges are our working estimates, not promises. For a full month of work in order, follow [the 30-day plan](/blog/get-your-saas-recommended-by-chatgpt)." },
        shot("prominelle-fixes", "Prominelle worklist ranking the next fixes for a brand with a draft attached", "Prominelle does checks 4 to 7 every week and drafts the fix. A real scan of Tally, a public brand that is not our customer."),
        { t: "callout", tone: "tip", title: "Run the checks in a few minutes", text: "[Start a free scan](/scan). It asks 25 buyer questions in ChatGPT, Google AI Mode and Gemini and shows who is named, which pages were used, and what to fix first." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Can I pay ChatGPT to recommend my software?", a: "You can buy ads where OpenAI offers them. Ads are labelled and separate from the answer. We found nothing from OpenAI that sells a place inside a recommendation." },
          { q: "Why does ChatGPT recommend my competitor and not me?", a: "Open the sources under that answer. In most cases your competitor is on those pages and you are not. That page list is your to-do list." },
          { q: "I rank first on Google. Why am I missing in ChatGPT?", a: "ChatGPT rewrites the question into its own searches and can use other sources. Google rank helps you get found. It does not make the page mention you." },
          { q: "Is my product too new?", a: "New helps nobody by itself, but it is not a block. 42% of the cited sites we could date were registered in 2026. ChatGPT also reads new pages when it searches." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "Our study: which sites ChatGPT uses to pick software", href: "/research/chatgpt-software-picks", note: "83 answers, December 2026" },
    { label: "OpenAI: overview of its crawlers", href: "https://developers.openai.com/api/docs/bots", note: `read ${CHECKED}` },
    { label: "OpenAI Help: how ChatGPT ranks search results", href: "https://help.openai.com/en/articles/20001763-chatgpt-search-recommendation-ranking-and-personalization", note: `read ${CHECKED}` },
    { label: "Ahrefs: how to get cited by ChatGPT", href: "https://ahrefs.com/blog/how-to-get-cited-by-chatgpt/", note: "December 8, 2026" },
    { label: "Ahrefs: self-promotional lists experiment", href: "https://ahrefs.com/blog/self-promotional-content-ai-seo-experiment/", note: "34 pages, February to May 2026" },
  ],
  related: ["get-your-saas-recommended-by-chatgpt", "get-on-the-pages-ai-cites", "fix-wrong-chatgpt-facts"],
};
