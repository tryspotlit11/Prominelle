import type { Guide } from "@/lib/docs/types";
import { ENGINE_STUDY as d, ENGINE_STUDY_PATH, engineData } from "@/lib/engine-study";
import { shot } from "./shots";
import { AUTHOR } from "./tools";

const e = engineData("google_ai_mode");
const READ = "Read January 2, 2027";
const GUIDE = "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide";
const CONTROL = "https://support.google.com/webmasters/answer/16908024?hl=en";
const REPORT = "https://support.google.com/webmasters/answer/16984139?hl=en";
const AHREFS = "https://ahrefs.com/blog/ai-overviews-vs-ai-mode/";

export const guide: Guide = {
  slug: "how-to-show-up-in-google-ai-mode",
  title: `How to show up in Google AI Mode: what ${e.answers} answers showed us`,
  seoTitle: "How to Show Up in Google AI Mode (145 Answers Studied)",
  description: `We saved ${e.answers} Google AI Mode answers to see which sites it uses. ${e.listShare}% of links went to lists. Six steps, the Search Console setting, and what to skip.`,
  excerpt: `To show up in Google AI Mode, your page must be indexed and allowed in Google's AI features, and your brand should be named on the lists AI Mode reads. In our ${e.answers} answers, ${e.listShare}% of links went to “best” or “top” pages.`,
  category: "How-to",
  cover: "sources",
  published: "2027-01-02",
  author: AUTHOR,
  basis: `${e.answers} answers from the real Google AI Mode to ${d.questions} buyer questions about AI visibility tools, saved between December 21, 2026 and January 1, 2027, plus Google's own help pages. One product category only, so check your own market too.`,
  verdict: [
    { label: "Must have", text: "A page in Google's index, with a snippet allowed, and “Include” in Search Console's AI setting." },
    { label: "Biggest chance", text: `The “best” lists for your question. Zapier alone was linked in ${e.topSites[0].pct}% of the answers we saw.` },
    { label: "Also used", text: `Reddit, in ${e.topSites[1].pct}% of the answers.` },
    { label: "Not needed", text: "llms.txt, special schema, or text written only for AI." },
  ],
  sections: [
    {
      id: "what-is-ai-mode",
      title: "What is Google AI Mode?",
      blocks: [
        { t: "p", text: "AI Mode is a tab in Google Search where you chat and Google writes the whole answer. AI Overviews is something else: the short summary above the normal results." },
        { t: "p", text: `They do not use the same pages. Ahrefs compared both on 540,000 searches, and [only 13.7% of the links were the same](${AHREFS}). That data is from September 2025. Being in AI Overviews does not put you in AI Mode.` },
      ],
    },
    {
      id: "what-it-uses",
      title: "Which sites does AI Mode use?",
      blocks: [
        shot("ai-mode-top-sites", "Bar chart of the sites Google AI Mode linked to most, led by Zapier and Reddit", `The sites AI Mode linked to most in our ${e.answers} answers.`),
        { t: "list", items: [
          `**Lists.** ${e.listShare}% of its links had “best”, “top” or “alternatives” in the title. In ChatGPT it was ${engineData("chatgpt").listShare}%.`,
          `**One strong site can rule a topic.** Zapier appeared in ${e.topSites[0].pct}% of the answers.`,
          "**Small sites too.** Two personal websites were in the top five. You do not need to be a big publisher.",
          "**Few links from the tools themselves.** ChatGPT linked to the tools' own websites much more.",
        ] },
        { t: "p", text: "AI Mode hides some sources behind a “+1”, so these numbers are a minimum." },
      ],
    },
    {
      id: "steps",
      title: "Six steps to show up in AI Mode",
      blocks: [
        { t: "h3", text: "1. Check that Google may use your site" },
        { t: "p", text: `Since August 31, 2026, every site has [a setting in Search Console](${CONTROL}) for Google's AI features. Open Settings, then “Search generative AI”. It should say “Include”. That is the default, but someone on your team may have changed it.` },
        shot("google-ai-control", "Google's help page for the Search generative AI control, with the include and exclude options", "Google's help page for the setting, January 2, 2027."),
        { t: "p", text: "Also check that the page is indexed and has no `nosnippet` or `noindex` tag." },
        { t: "h3", text: "2. Find the lists AI Mode uses for your question" },
        { t: "p", text: "Ask your buyer question in AI Mode five times. Write down each source. The pages that come back are your target. A list nobody uses is not worth your time." },
        { t: "h3", text: "3. Ask to be added, with a reason" },
        { t: "p", text: "Tell the author what their list is missing and who you are right for. Offer a free account so they can test. Our guide has [an email you can copy](/blog/get-on-the-pages-ai-cites)." },
        { t: "h3", text: "4. Write one page that only you could write" },
        { t: "p", text: `Google asks for [“non-commodity” content](${GUIDE}): first-hand experience, not a repeat of what others wrote. Your own test, prices you checked, a real customer's numbers.` },
        { t: "h3", text: "5. Put the answer first" },
        { t: "p", text: "Answer the title in the first two sentences. Give each section a clear heading. Google says there is no perfect length and no need to cut text into tiny pieces." },
        { t: "h3", text: "6. Cover the next question too" },
        { t: "p", text: "AI Mode turns one question into several searches. If you write about your price, also say who it is for and what it does not do. Keep it on one good page. Our guide to [query fan-out](/blog/query-fan-out) explains why." },
      ],
    },
    {
      id: "measure",
      title: "How do you check if it worked?",
      blocks: [
        { t: "table", head: ["Tool", "Shows you", "Does not show you"], rows: [
          [`[Search Console AI report](${REPORT})`, "Clicks and views of your pages in AI Overviews and AI Mode", "Who was named instead of you, or a mention without a link"],
          ["Asking by hand", "The full answer, today", "What happens next week"],
          ["[An AI Mode tracker](/google-ai-mode-visibility-tracker)", "How often you are named, who else is, and which sites were used", "What real people typed"],
        ] },
        { t: "p", text: `Give it time and count more than one answer. When we asked AI Mode the same question again, only ${e.sameTools}% of the tools stayed the same on average.` },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Does ranking on Google help with AI Mode?", a: "Yes, it helps. AI Mode finds pages through Google's own search. But it runs several searches at once, and it can name you from someone else's page." },
          { q: "Do I need schema for AI Mode?", a: "No. Google says there is no special schema to add. Keep it for normal results, like stars and prices. See [the tests on schema and llms.txt](/blog/do-llms-txt-and-schema-help)." },
          { q: "Can I pay to be in AI Mode answers?", a: "Ads are a separate thing and are marked as ads. This guide is about the answer itself, which cannot be bought from Google." },
          { q: "Is AI Mode the same as Gemini?", a: `No. Both are made by Google, but they gave different answers in our test. [See the comparison](${ENGINE_STUDY_PATH}).` },
        ] },
      ],
    },
  ],
  sources: [
    { label: "Google: optimizing for generative AI features", href: GUIDE, note: READ },
    { label: "Google: Search generative AI control", href: CONTROL, note: READ },
    { label: "Google: generative AI performance report", href: REPORT, note: READ },
    { label: "Ahrefs: AI Overviews vs AI Mode", href: AHREFS, note: `December 15, 2025. ${READ}` },
  ],
  related: ["how-to-get-recommended-by-gemini", "query-fan-out", "get-on-the-pages-ai-cites"],
};
