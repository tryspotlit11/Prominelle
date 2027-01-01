import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR } from "./tools";

const READ = "Read January 2, 2027";
const GOOGLE = "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide";
const AHREFS = "https://ahrefs.com/blog/query-fan-out/";
const PEEC = "https://peec.ai/blog/how-to-get-cited-by-chatgpt";

export const guide: Guide = {
  slug: "query-fan-out",
  title: "What is query fan-out, and what should you do about it?",
  seoTitle: "What Is Query Fan-Out? Explained With Real Examples",
  description: "Query fan-out is when AI turns one question into several searches. See real examples from Google and ChatGPT, how many searches, and what to change on your page.",
  excerpt: "Query fan-out is when an AI app turns your one question into several searches and mixes the results into one answer. It means a page can be used for a question it was never written for. It does not mean you need a page for every search.",
  category: "Explainer",
  cover: "answer",
  published: "2027-01-02",
  author: AUTHOR,
  basis: "Google's own guide, and published studies by Ahrefs and Peec AI, all read on January 2, 2027. We have no fan-out data of our own yet, so every number here is from someone else and is linked.",
  verdict: [
    { label: "In one line", text: "You type one question. The AI runs several searches." },
    { label: "How many?", text: "It depends on the app. Ahrefs quotes 9 to 11 on average. Peec AI saw one or two in the newest ChatGPT." },
    { label: "What helps", text: "One clear page that also answers the next questions: price, who it is for, compared with what." },
    { label: "What hurts", text: "A separate page for every search. Google calls that spam when it is done to influence results." },
  ],
  sections: [
    {
      id: "meaning",
      title: "What is query fan-out?",
      blocks: [
        { t: "p", text: `“Query” means a search. “Fan-out” means spreading out, like a hand fan. [Google describes it](${GOOGLE}) as a set of related searches that the AI runs at the same time, to collect more information for one question.` },
        shot("query-fan-out", "One question about weeds in a lawn becomes three separate searches and then one answer", "Google's own example, drawn by us."),
        { t: "p", text: "Look at the second search: “remove weeds without chemicals”. The person never said they wanted to avoid chemicals. The AI guessed that it might matter." },
      ],
    },
    {
      id: "chatgpt-example",
      title: "What does it look like in ChatGPT?",
      blocks: [
        { t: "p", text: `Peec AI studied [hundreds of ChatGPT chats where the searches were visible](${PEEC}). One person asked for the best budgeting software for finance teams. ChatGPT ran five searches. Four of them had the name of a known product and the word “official”. Only one was a general “best” search.` },
        { t: "p", text: "That tells you something important. For many questions, ChatGPT already has a few brands in mind. It searches to check them. A brand it does not know has to come in through the general search, which usually means through a list." },
        { t: "callout", tone: "note", title: "Look at the date", text: "AI companies change this often. Peec saw different behaviour between two ChatGPT versions, one month apart." },
      ],
    },
    {
      id: "how-many",
      title: "How many searches does AI run?",
      blocks: [
        { t: "table", head: ["App", "Searches for one question", "Who says so"], rows: [
          ["AI apps in general", "9 to 11 on average", `Seer and Nectiv, quoted by [Ahrefs](${AHREFS})`],
          ["Google AI Mode", "Usually 5 to 11 for a shopping question", `[Ahrefs](${AHREFS})`],
          ["ChatGPT with GPT-6", "Usually 1 or 2", `[Peec AI](${PEEC})`],
          ["ChatGPT Deep Research", "420 in one test", `[Ahrefs](${AHREFS})`],
        ] },
        { t: "p", text: "These were measured in different ways and at different times. Use them as a rough idea, not as a rule." },
      ],
    },
    {
      id: "what-to-do",
      title: "What should you change on your page?",
      blocks: [
        { t: "steps", items: [
          { title: "List the next five questions", body: "After “best CRM for a small team”, a buyer asks: what does it cost, is it easy, does it work with Gmail, how does it compare, can I leave later?" },
          { title: "Answer them on the same page", body: "Give each one a heading and a short, direct answer. You do not need ten pages." },
          { title: "Say who it is for, in plain words", body: "“For teams of 2 to 20 people” can match a search you never thought of." },
          { title: "Keep your official facts clear", body: "If ChatGPT searches for “[your brand] official”, it should find a page with your real price and features." },
          { title: "Be on other people's pages", body: "Many of these searches look for reviews, lists and comparisons. You cannot answer those on your own site. [Start here](/blog/get-on-the-pages-ai-cites)." },
        ] },
      ],
    },
    {
      id: "what-not-to-do",
      title: "Should you make a page for every fan-out search?",
      blocks: [
        { t: "p", text: `No, for two reasons. First, they keep changing. Ahrefs found that [over 95% of these searches](${AHREFS}) have no regular searches by people. Second, Google says that making pages for every variation, mainly to influence rankings or AI answers, [breaks its spam policy](${GOOGLE}).` },
        { t: "p", text: "Look for the theme behind the searches instead. If they keep asking about price, your page is missing a clear price." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Can I see the searches AI runs?", a: "Sometimes. AI Mode and ChatGPT may show a short note of what they are searching. Some paid tools collect them." },
          { q: "Is query fan-out the same as keywords?", a: "No. People type keywords. An AI writes fan-out searches, and it may write different ones next time." },
          { q: "Does it change SEO?", a: "It makes complete, clear pages more useful. The basics stay the same." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "Google: optimizing for generative AI features", href: GOOGLE, note: READ },
    { label: "Ahrefs: what is query fan-out?", href: AHREFS, note: `March 2, 2026. ${READ}` },
    { label: "Peec AI: how to get cited by ChatGPT", href: PEEC, note: `November 20, 2026. ${READ}` },
  ],
  related: ["what-is-geo", "how-to-show-up-in-google-ai-mode", "how-ai-picks-brands"],
};
