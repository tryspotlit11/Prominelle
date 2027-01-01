import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR, CHECKED } from "./tools";

export const guide: Guide = {
  slug: "see-which-websites-chatgpt-cites",
  title: "How to see which websites ChatGPT cites",
  seoTitle: "How to see which websites ChatGPT cites (4 ways)",
  description: "Open the sources behind any ChatGPT answer in two clicks, then find the sites it uses for your whole category. Four methods and data from 83 answers.",
  excerpt: "Two clicks show the sources of one answer. One answer is not enough, though, because the pages change each time. Here is how to find the sites that keep coming back.",
  category: "How-to",
  cover: "sources",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `Screenshots are from ChatGPT, logged out, on ${CHECKED}. The numbers are from our study of 83 ChatGPT answers to 16 software questions (US, December 15 to 25, 2026).`,
  verdict: [
    { label: "One answer", text: "Open the **•••** menu under the answer and choose **View sources**, or press the Sources button." },
    { label: "No sources shown?", text: "ChatGPT answered from memory. Press **+**, choose **Web search**, and ask again." },
    { label: "A whole category", text: "Ask 10 or more buyer questions, twice, and count which sites repeat." },
    { label: "Your own pages", text: "Check visits tagged **utm_source=chatgpt.com** and OAI-SearchBot in your server logs." },
  ],
  sections: [
    {
      id: "one-answer",
      title: "Way 1. See the sources of one answer",
      time: "1 minute",
      blocks: [
        { t: "list", ordered: true, items: [
          "Open ChatGPT. You can do this without an account.",
          "Ask your question. To be sure it searches, press **+** and choose **Web search** first.",
          "Look for small source labels inside the text. Each one is a link.",
          "Under the answer, open the **•••** menu and choose **View sources**.",
        ] },
        shot("chatgpt-view-sources-menu", "ChatGPT three-dot menu open under an answer with the option View sources", "Step 4: the menu under the answer. December 30, 2026."),
        { t: "p", text: "A panel opens with every page behind the answer." },
        shot("chatgpt-sources-panel", "ChatGPT Sources panel with a list of cited websites and page titles", "The Sources panel for “Which AI visibility tools do you recommend for a B2B SaaS?” Nearly all are the vendors' own pages. December 30, 2026."),
        { t: "p", text: "Look at what is in that list. We asked for a recommendation, and almost every source was a product's own site: pricing pages, feature pages, even a page written for AI. Only one was an independent list. **Your own pages can be sources, if they answer the question.**" },
      ],
    },
    {
      id: "no-sources",
      title: "Why does ChatGPT sometimes show no sources?",
      blocks: [
        { t: "p", text: "Because it did not search. ChatGPT decides by itself when to look something up. If it thinks it knows the answer, it writes from memory, and there is nothing to cite." },
        { t: "p", text: "Do not ask “where did you get that?” afterwards. It may give you links that sound right but were never used. Ask again with Web search on, and trust only the panel." },
        shot("openai-search-help", "OpenAI help article explaining how ChatGPT searches the web and shows sources", "OpenAI's help page on search. It also says results can be incomplete, outdated or wrong. December 30, 2026."),
      ],
    },
    {
      id: "category",
      title: "Way 2. Find the sites it uses for your category",
      time: "1 hour",
      blocks: [
        { t: "p", text: "One answer can mislead you. We asked the same software questions more than once: about 80% of the recommended tools stayed the same, but only 31% of the cited pages did. So look for sites that come back." },
        { t: "list", ordered: true, items: [
          "Write 10 buyer questions, such as “best X for Y” and “X alternatives”.",
          "Ask each one in a new logged-out chat with Web search on.",
          "Copy every source link into a sheet, one per row.",
          "Do it again two or three days later.",
          "Count the domains. Anything that shows up in three or more answers is worth your time.",
        ] },
        { t: "copy", title: "Sheet header", text: "date,question,source url,domain,page type (list / vendor / review / news / docs / forum),are we on it? (yes/no),who runs it" },
        { t: "p", text: "The “are we on it?” column is the whole point. A cited page without you on it is a lead. A cited page that has you with an old price is a correction." },
      ],
    },
    {
      id: "what-we-found",
      title: "What kind of websites does ChatGPT cite?",
      blocks: [
        { t: "p", text: "We did this for 16 software categories. Here is what 83 answers pointed to:" },
        { t: "stats", items: [
          { value: "152", label: "different pages, on 119 different websites" },
          { value: "131", label: "of those pages had “best” or “top” in the title" },
          { value: "0", label: "answers cited Reddit, G2, Capterra or Trustpilot" },
        ] },
        shot("prominelle-source-study", "Prominelle research page about which sites ChatGPT uses to pick software", "The full study, with the list of sites to download: [which sites ChatGPT uses to pick software](/research/chatgpt-software-picks)."),
        { t: "p", text: "Two things to take from it. First, lists win for “best” questions. Ahrefs found the same at a larger scale: “best X” lists were 43.8% of the pages ChatGPT used across 750 questions. Second, many sites are not famous. 42% of the sites we could date were registered in 2026. See more [numbers on AI citations](/research/ai-visibility-statistics#citations)." },
        { t: "p", text: "This was software, in the US, in December. Your category can look different. And other AI apps do: Gemini and Google AI Mode did cite Reddit in our own tracking. Here is [how to check Gemini and Perplexity](/blog/track-gemini-and-perplexity-mentions)." },
      ],
    },
    {
      id: "own-pages",
      title: "Way 3. Check if ChatGPT uses your own pages",
      time: "10 minutes",
      blocks: [
        { t: "list", items: [
          "**Analytics.** OpenAI says links from ChatGPT carry utm_source=chatgpt.com. Look at which pages those visits land on. Those pages were shown to someone.",
          "**Server logs.** Search for OAI-SearchBot, which finds pages for search, and ChatGPT-User, which opens a page because a person's question needed it.",
          "**A direct test.** Ahrefs shares a neat one. Paste the prompt below with your exact title.",
        ] },
        { t: "copy", title: "Is my page known to ChatGPT search?", text: "Search the web for: \"[your exact page title]\" site:[yourdomain.com]\nList the results with their URLs. Do not open any page." },
        { t: "p", text: "Run it two or three times, since ChatGPT rewrites searches. If nothing shows up, check that crawlers can get in. Our [free crawler check](/tools/ai-crawler-check) takes a minute." },
        shot("openai-crawlers", "OpenAI documentation describing OAI-SearchBot, ChatGPT-User and GPTBot", "OpenAI's own list of its crawlers and what each is for. December 30, 2026."),
      ],
    },
    {
      id: "tool",
      title: "Way 4. Let a tool collect the sources",
      time: "A few minutes",
      blocks: [
        { t: "p", text: "Most AI visibility tools save cited pages. Check for three things: does it read the real app, can you open the full answer, and does it tell you which pages leave you out?" },
        shot("prominelle-sources", "Prominelle sources view with cited pages, citation counts and labels showing which pages miss the brand", "Prominelle: every page AI cited, how often, and where you are missing. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "Prominelle does this for ChatGPT, Google AI Mode and Gemini. The [first scan is free](/scan) and shows the sources for 25 questions. [Peec AI](https://peec.ai), [OtterlyAI](https://otterly.ai) and [Profound](https://www.tryprofound.com) also report sources, and cover more AI apps." },
      ],
    },
    {
      id: "next",
      title: "What to do with the list",
      blocks: [
        { t: "table", head: ["The page is…", "And you are…", "Do this"], rows: [
          ["An independent “best” list", "Missing", "Write to the author with one clear reason to add you"],
          ["An independent list", "On it, with wrong facts", "Send the exact correction and a link"],
          ["A competitor's own list", "Missing", "Skip it. Write a better, fairer page of your own"],
          ["A competitor's pricing or feature page", "Not applicable", "Make your own equal page clearer"],
          ["Official docs or a government page", "Not applicable", "Leave it. You cannot get on it"],
          ["A Reddit or forum thread", "Missing", "Answer as yourself, and say who you are"],
        ] },
        { t: "p", text: "The next step is in [how to get on the pages AI cites](/blog/get-on-the-pages-ai-cites), with outreach emails you can use." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Can you see ChatGPT's sources without an account?", a: "Yes. OpenAI says search is available to logged-out users too, and we took the screenshots on this page without signing in." },
          { q: "Does ChatGPT use Google results?", a: "OpenAI says it uses search partners, and that results from other search providers can influence the order of links. It does not publish a full list of how it picks each page." },
          { q: "Are the sources the only thing behind an answer?", a: "No. The model also knows things from training. The panel shows the pages it used in that search, not everything it has read." },
          { q: "Why do the sources change each time?", a: "ChatGPT rewrites your question into searches, and it does not always write the same ones. In our study only 31% of pages repeated. Count over several answers." },
          { q: "Does ChatGPT cite Reddit?", a: "Not in our 83 answers about software. It may do so on other topics. Always check your own questions before you spend time there." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "Our study: which sites ChatGPT uses to pick software", href: "/research/chatgpt-software-picks", note: "83 answers, December 2026" },
    { label: "OpenAI Help: searching the web with ChatGPT", href: "https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt", note: `read ${CHECKED}` },
    { label: "OpenAI Help: ranking and personalization in ChatGPT search", href: "https://help.openai.com/en/articles/20001763-chatgpt-search-recommendation-ranking-and-personalization", note: `read ${CHECKED}` },
    { label: "OpenAI: publishers and developers FAQ (chatgpt.com tag)", href: "https://help.openai.com/en/articles/12627856-publishers-and-developers-faq", note: `checked ${CHECKED}` },
    { label: "OpenAI: overview of its crawlers", href: "https://developers.openai.com/api/docs/bots", note: `read ${CHECKED}` },
    { label: "Ahrefs: “best” lists research", href: "https://ahrefs.com/blog/best-lists-research/", note: "750 questions, December 2025" },
    { label: "Ahrefs: how to get cited by ChatGPT", href: "https://ahrefs.com/blog/how-to-get-cited-by-chatgpt/", note: "December 8, 2026" },
  ],
  related: ["get-on-the-pages-ai-cites", "track-brand-mentions-in-ai-search", "get-your-saas-recommended-by-chatgpt"],
};
