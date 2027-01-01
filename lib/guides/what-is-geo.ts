import type { Guide } from "@/lib/docs/types";
import { ENGINE_STUDY as d, ENGINE_STUDY_PATH, engineData } from "@/lib/engine-study";
import { shot } from "./shots";
import { AUTHOR } from "./tools";

const READ = "Read January 2, 2027";
const GOOGLE = "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide";

export const guide: Guide = {
  slug: "what-is-geo",
  title: "What is GEO? A simple guide, and how it differs from SEO and AEO",
  seoTitle: "What Is GEO? Generative Engine Optimization vs SEO and AEO",
  description: "GEO means getting your brand named in answers written by AI. What it is, how it differs from SEO and AEO, what Google says, and five first steps.",
  excerpt: "GEO (generative engine optimization) is the work of getting your brand named in answers written by AI, such as ChatGPT, Gemini and Google AI Mode. Most of it is good SEO. The new part is being named on other people’s pages.",
  category: "Explainer",
  cover: "answer",
  published: "2027-01-02",
  author: AUTHOR,
  basis: `Google's own guide for site owners, the 2023 research paper that gave GEO its name, and ${d.answers} answers we saved from ChatGPT, Gemini and Google AI Mode. Outside pages were read on January 2, 2027.`,
  verdict: [
    { label: "GEO in one line", text: "Getting AI to name your brand, and to describe it correctly." },
    { label: "Is it new?", text: "Partly. Google calls it “still SEO”. The difference is that you can win without a click, and lose while ranking first." },
    { label: "What to do first", text: "Ask AI your buyers' questions, and write down which pages it uses. Then get named on those pages." },
    { label: "What to skip", text: "Special files, hidden text and hundreds of AI-written pages." },
  ],
  sections: [
    {
      id: "meaning",
      title: "What does GEO mean?",
      blocks: [
        { t: "p", text: "GEO stands for **generative engine optimization**. A “generative engine” is a search tool that writes an answer instead of only listing links. ChatGPT, Gemini, Perplexity, Google AI Mode and Google AI Overviews are examples." },
        { t: "p", text: "The name comes from [a research paper](https://arxiv.org/abs/2311.09735) first posted in November 2023. Its authors tested small changes to web pages and found they could raise a page's visibility in AI answers by up to 40%. That was in their own test setup, and the results were different from topic to topic. Treat it as a sign that pages can be improved, not as a promise." },
        { t: "callout", tone: "note", title: "Not to be confused with", text: "“Geo” in “geo-targeting” means location. That is a different subject." },
      ],
    },
    {
      id: "how-answers-are-made",
      title: "How does an AI answer get made?",
      blocks: [
        { t: "p", text: "When an AI app searches the web, it goes through four steps. It may also answer from memory, without searching." },
        shot("geo-how-ai-answers", "Four steps of an AI answer: you ask, it searches, it picks pages, it answers", "How an AI answer is made when the app searches the web."),
        { t: "p", text: "This is why a good Google position is not enough. Your page can be found and still not be used. It can be used, and the AI can still name a competitor from that same page." },
      ],
    },
    {
      id: "geo-vs-seo-vs-aeo",
      title: "GEO vs SEO vs AEO: what is the difference?",
      blocks: [
        shot("geo-seo-aeo", "Table that compares SEO, AEO and GEO by place, goal, main work and measure", "The three terms next to each other."),
        { t: "table", head: ["", "SEO", "AEO", "GEO"], rows: [
          ["Full name", "Search engine optimization", "Answer engine optimization", "Generative engine optimization"],
          ["Goal", "Rank your page", "Be the short answer", "Be named in a written answer"],
          ["You win when", "People click your link", "Your text is shown", "The AI recommends you, with or without a link"],
          ["Your own pages", "Most of the work", "Most of the work", "Only part of the work"],
          ["Other people's pages", "Give you links", "Help a little", "Often decide who gets named"],
        ] },
        { t: "p", text: "In real life people mix these words, and also say AI SEO or LLMO. Don't lose time on the name." },
      ],
    },
    {
      id: "what-google-says",
      title: "What does Google say about GEO?",
      blocks: [
        { t: "p", text: `[Google's guide](${GOOGLE}) is clear: for Google Search, work on AI answers is part of SEO. Its AI features use the normal search index and ranking systems.` },
        shot("google-on-geo", "A note in Google's guide that explains AEO and GEO and says it is still SEO", "From Google Search Central, January 2, 2027."),
        { t: "p", text: "Remember that Google speaks only for Google. ChatGPT has its own search, and it behaves differently." },
      ],
    },
    {
      id: "what-is-different",
      title: "What is really different from SEO?",
      blocks: [
        { t: "p", text: `We asked three AI apps the same ${d.questions} buyer questions. Two things stood out.` },
        { t: "stats", items: [
          { value: `${engineData("google_ai_mode").listShare}%`, label: "of the links in Google AI Mode went to “best” or “top” lists" },
          { value: `${engineData("chatgpt").listShare}%`, label: "in ChatGPT, which opens the tools' own websites more" },
          { value: `${d.brandSpread.one}%`, label: "of the tools named in a side-by-side check came from one app only" },
        ] },
        { t: "list", items: [
          "**Other people's pages matter more.** A list on someone else's website can decide if you are named.",
          "**There is no single position.** Answers change each time. You count how often you are named.",
          `**Each app is its own channel.** You can be strong in Gemini and missing in ChatGPT. [See the full study](${ENGINE_STUDY_PATH}).`,
        ] },
      ],
    },
    {
      id: "first-steps",
      title: "How to start with GEO in one week",
      blocks: [
        { t: "steps", items: [
          { title: "Write ten buyer questions", time: "20 minutes", body: "Use the words a buyer uses before they know you. Our free [buyer question finder](/tools/buyer-question-finder) can suggest some." },
          { title: "Ask each one in new chats", time: "1 hour", body: "Use ChatGPT, Gemini and Google AI Mode. Note who is named and which pages are linked." },
          { title: "Fix your own basics", time: "1 hour", body: "Say on your home page what you are, who you are for and what it costs. Make sure crawlers are not blocked, with our [AI crawler check](/tools/ai-crawler-check)." },
          { title: "Write to three lists", time: "2 hours", body: "Choose the pages that came up most. [Here is how to ask](/blog/get-on-the-pages-ai-cites)." },
          { title: "Ask again next week", time: "1 hour", body: "Same questions, same words. Change one thing at a time, so you know what helped." },
        ] },
      ],
    },
    {
      id: "skip",
      title: "What can you skip?",
      blocks: [
        { t: "p", text: `Google says you do not need llms.txt, special markup, or text written only for AI. It also warns that making a page for every possible search can break its spam rules. We collected the tests on each tactic in [what works in AI search](/research/what-works-in-ai-search).` },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Is GEO replacing SEO?", a: "No. AI apps still need pages to read, and Google's AI uses its normal search systems. GEO adds to SEO." },
          { q: "How long does GEO take?", a: "Nobody can give an honest number. Being added to a page AI already uses can show up within days or weeks. Becoming a name AI knows takes much longer." },
          { q: "Can a small brand do GEO?", a: "Yes, on narrow questions. “Best CRM” is full. “Best CRM for two-person agencies” has more room." },
          { q: "How do I measure GEO?", a: "Count the share of answers that name you, per app and per question. See [what a good score looks like](/research/ai-visibility-benchmarks)." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "Google: optimizing for generative AI features", href: GOOGLE, note: READ },
    { label: "Aggarwal and others: GEO, Generative Engine Optimization (KDD 2024)", href: "https://arxiv.org/abs/2311.09735", note: READ },
  ],
  related: ["query-fan-out", "how-ai-picks-brands", "how-often-to-check-ai-visibility"],
};
