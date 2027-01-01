import type { Guide } from "@/lib/docs/types";
import { ENGINE_STUDY as d, ENGINE_STUDY_PATH, engineData } from "@/lib/engine-study";
import { shot } from "./shots";
import { AUTHOR } from "./tools";

const e = engineData("gemini");
const READ = "Read January 2, 2027";
const AHREFS = "https://ahrefs.com/blog/most-cited-domains-gemini/";
const SEER = "https://seerinteractive.com/insights/gemini-citations-decreased-23pp-why-that-matters";

export const guide: Guide = {
  slug: "how-to-get-recommended-by-gemini",
  title: "How to get recommended by Gemini: what it reads and what you can do",
  seoTitle: "How to Get Recommended by Gemini (148 Answers Studied)",
  description: `We saved ${e.answers} Gemini answers. Reddit was in ${e.topSites[0].pct}%, and ${e.listShare}% of links were lists. Five honest steps to help Gemini name your brand.`,
  excerpt: `Gemini names brands it finds on Reddit, in “best” lists and in long guides on company blogs. In ${e.answers} answers we saved, Reddit was linked in ${e.topSites[0].pct}%. Here is how to use that without tricks.`,
  category: "How-to",
  cover: "rank",
  published: "2027-01-02",
  author: AUTHOR,
  basis: `${e.answers} answers from the real Gemini app to ${d.questions} buyer questions about AI visibility tools, December 21, 2026 to January 1, 2027. We compare them with larger studies by Ahrefs and Seer. Our sample covers one product category.`,
  verdict: [
    { label: "Uses most", text: `Reddit (${e.topSites[0].pct}% of answers), then guides and lists on company blogs.` },
    { label: "Changes fast", text: `Ask twice and only ${e.sameSites}% of the websites are the same.` },
    { label: "Best first step", text: "Get added to two or three lists it already uses for your question." },
    { label: "Do not", text: "Post fake praise on Reddit. It can get you banned, and people remember." },
  ],
  sections: [
    {
      id: "what-it-reads",
      title: "Which sites does Gemini use?",
      blocks: [
        shot("gemini-top-sites", "Bar chart of the sites Gemini linked to most, led by Reddit at 35 percent", `The sites Gemini linked to most in our ${e.answers} answers.`),
        { t: "p", text: `Reddit came first. Ahrefs found the same on a much larger scale: among Gemini's top sources in the US, Reddit held [29.9% of the citations](${AHREFS}) in November 2026, followed by Wikipedia and YouTube.` },
        { t: "p", text: `After Reddit, our list is full of long guides on company blogs. ${e.listShare}% of the links were “best” or “top” pages. Some were written by companies that sell one of the tools on the list.` },
      ],
    },
    {
      id: "moving-target",
      title: "Why does Gemini keep changing?",
      blocks: [
        { t: "p", text: `Seer Interactive followed 82,000 Gemini answers for 20 brands. In [a few weeks of early 2026](${SEER}), the share of answers with sources fell from 99% to 76%. Citations of “best of” articles fell by 40%, and YouTube dropped from 18% of answers to 3%. Google did not announce it.` },
        { t: "p", text: "So do not build your whole plan on one trick. Being known in several places is safer." },
        shot("same-question-again", "Chart of how much stays the same when the same question is asked again in three AI apps", "Gemini changes its websites the most. The brands it names are steadier."),
      ],
    },
    {
      id: "steps",
      title: "Five steps that follow the evidence",
      blocks: [
        { t: "steps", items: [
          { title: "Save ten answers", time: "1 hour", body: "Ask Gemini your main buyer question ten times, in new chats. Open the Sources button under each answer. Count which pages come back." },
          { title: "Get on those pages", time: "2 hours", body: "Write to the authors of the two or three lists you saw most. Say who you are right for, and who you are not. [Copy our email](/blog/get-on-the-pages-ai-cites)." },
          { title: "Help on Reddit, openly", time: "1 hour a week", body: "Find threads where buyers ask your question. Give a full answer that is useful even without your product. Say that you work on it." },
          { title: "Write one fair guide", time: "1 day", body: "Compare the real options in your category, with prices and dates. Say when a competitor is the better choice. Put the answer at the top." },
          { title: "Make your facts easy", time: "1 hour", body: "State what you are, who you are for and your price on your home page and pricing page. Use the same words everywhere." },
        ] },
      ],
    },
    {
      id: "gemini-vs-ai-mode",
      title: "Is Gemini the same as Google AI Mode?",
      blocks: [
        { t: "p", text: "No, even though Google makes both. We asked them the same questions:" },
        { t: "table", head: ["", "Gemini", "Google AI Mode"], rows: [
          ["Site linked most", `${e.topSites[0].name} (${e.topSites[0].pct}%)`, `${engineData("google_ai_mode").topSites[0].name} (${engineData("google_ai_mode").topSites[0].pct}%)`],
          ["Links to lists", `${e.listShare}%`, `${engineData("google_ai_mode").listShare}%`],
          ["Usual answer length", `${e.words} words`, `${engineData("google_ai_mode").words} words`],
          ["In Search Console", "No", "Yes"],
        ] },
        { t: "p", text: `They shared at least one website in ${d.pairs["google_ai_mode|gemini"].site} of ${d.sets} checks. [See all three apps compared](${ENGINE_STUDY_PATH}).` },
      ],
    },
    {
      id: "measure",
      title: "How do you know it is working?",
      blocks: [
        { t: "p", text: "Google's AI report in Search Console [does not include the Gemini app](https://support.google.com/webmasters/answer/16984139?hl=en). Google Analytics can show visits from Gemini, in its “AI Assistant” channel. Neither one shows answers where you were named without a click." },
        { t: "p", text: "For that, ask the same questions every week and count. You can do it in a spreadsheet, or use our [Gemini visibility tracker](/gemini-visibility-tracker). The first check is free." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Can I submit my website to Gemini?", a: "There is no form for it. Make sure Google can crawl and index your site. That is the door Google's products use." },
          { q: "How long until Gemini names me?", a: "We cannot promise a time. Gemini changes its sources often, so a new mention can appear quickly and also disappear again." },
          { q: "Why does Gemini show no sources?", a: "Google says the Sources button appears only when sources are available. Gemini can also answer from what it already learned." },
          { q: "Does Google Ads help?", a: "We found no evidence that it does. Ads and answers are separate." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "Ahrefs: most-cited websites in Gemini, November 2026", href: AHREFS, note: READ },
    { label: "Seer Interactive: Gemini's citation drop", href: SEER, note: READ },
    { label: "Google: sources in Gemini Apps", href: "https://support.google.com/gemini/answer/14143489", note: READ },
    { label: "Google: generative AI performance report", href: "https://support.google.com/webmasters/answer/16984139?hl=en", note: READ },
  ],
  related: ["how-to-show-up-in-google-ai-mode", "track-gemini-and-perplexity-mentions", "get-on-the-pages-ai-cites"],
};
