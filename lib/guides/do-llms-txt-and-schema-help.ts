import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { AUTHOR } from "./tools";

const READ = "Read January 2, 2027";
const GOOGLE = "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide";
const LLMS = "https://ahrefs.com/blog/llmstxt-study/";
const SCHEMA = "https://ahrefs.com/blog/schema-ai-citations/";

export const guide: Guide = {
  slug: "do-llms-txt-and-schema-help",
  title: "Do llms.txt and schema help you show up in AI? What the tests found",
  seoTitle: "Do llms.txt and Schema Help AI Visibility? The Evidence",
  description: "97% of llms.txt files got no visit in a month, and schema made no clear difference in ChatGPT or AI Mode. What the tests found, and what to do instead.",
  excerpt: "Mostly no. In a study of 137,210 websites, 97% of the llms.txt files had no visit in a month. Adding schema did not clearly raise citations in ChatGPT or Google AI Mode. Schema is still worth having for normal Google results.",
  category: "Research",
  cover: "crawler",
  published: "2027-01-02",
  author: AUTHOR,
  basis: "Two large studies by Ahrefs and Google's own guide, read on January 2, 2027. We did not run these tests ourselves. We have an llms.txt file and schema on our own site, and a free tool that makes each of them.",
  verdict: [
    { label: "llms.txt", text: "Does not help in Google, by Google's own words. Almost no AI opens it." },
    { label: "Schema", text: "No clear effect on AI citations. Useful for normal Google results." },
    { label: "Should you pay for them?", text: "No. Both can be made for free in minutes." },
    { label: "Better use of an hour", text: "Ask to be added to one page that AI already uses." },
  ],
  sections: [
    {
      id: "what-are-they",
      title: "What are llms.txt and schema?",
      blocks: [
        { t: "p", text: "**llms.txt** is a small text file on your website. It lists your main pages for AI. Someone proposed it in 2024. It is an idea, not a rule that AI companies agreed to." },
        { t: "p", text: "**Schema** is hidden code that labels facts on a page: this is a price, this is a review, this is a question. Google has used it for years to show things like stars and prices in its results." },
      ],
    },
    {
      id: "llms-txt",
      title: "Does llms.txt work?",
      blocks: [
        { t: "stats", items: [
          { value: "137,210", label: "websites in the Ahrefs study" },
          { value: "28%", label: "had an llms.txt file" },
          { value: "97%", label: "of those files had no visit at all in May 2026" },
        ] },
        { t: "p", text: `If nobody opens the file, it cannot help. [See the study](${LLMS}). Google is just as clear: it ignores the file, and having one does no harm.` },
        shot("google-on-llms-txt", "Google's guide says site owners do not need llms.txt files because Google Search ignores them", "From Google's guide for site owners, January 2, 2027."),
        { t: "p", text: "There is one fair use. Some coding assistants can read it to find the right page in developer docs. If you sell to developers, it can be worth five minutes." },
      ],
    },
    {
      id: "schema",
      title: "Does schema help AI cite you?",
      blocks: [
        { t: "p", text: `Ahrefs followed [1,885 pages that added schema](${SCHEMA}) and compared them with 4,000 similar pages that did not.` },
        { t: "table", head: ["AI", "Change in citations", "What it means"], rows: [
          ["ChatGPT", "+2.2%", "Too small to tell from nothing"],
          ["Google AI Mode", "+2.4%", "Too small to tell from nothing"],
          ["Google AI Overviews", "−4.6%", "A small drop"],
        ] },
        { t: "p", text: "You may read that pages with schema are cited more. That can be true, and still not be because of schema. Well-kept sites have both good pages and schema." },
        { t: "p", text: "Keep it anyway for prices, reviews and products. It can make your normal Google result look better. Google says it is not needed for its AI features." },
      ],
    },
    {
      id: "limits",
      title: "What these tests cannot tell you",
      blocks: [
        { t: "list", items: [
          "AI companies can change this. A file that is ignored today may be read next year.",
          "The schema test covers pages that Ahrefs could follow. Your topic may act differently.",
          "“No clear effect” does not mean “proven zero”.",
        ] },
      ],
    },
    {
      id: "instead",
      title: "What should you do instead?",
      blocks: [
        { t: "steps", items: [
          { title: "Check that AI can open your site", time: "2 minutes", body: "A blocked crawler is a real problem. Use our free [AI crawler check](/tools/ai-crawler-check)." },
          { title: "Write your facts as normal text", time: "30 minutes", body: "What you are, who it is for, what it costs. Visible words on the page, not only in code." },
          { title: "Get on one page AI uses", time: "1 hour", body: "Find a list that comes up for your question and [ask to be added](/blog/get-on-the-pages-ai-cites)." },
          { title: "Then make the files, if you like", time: "5 minutes", body: "Our free [llms.txt maker](/tools/llms-txt) and [schema generator](/tools/schema-generator) do it for you." },
        ] },
        { t: "p", text: "We compared twelve tactics the same way in [what works in AI search](/research/what-works-in-ai-search)." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Can llms.txt hurt my site?", a: "Google says it neither helps nor harms. Just do not put anything private in it, because anyone can open it." },
          { q: "Is llms.txt the same as robots.txt?", a: "No. robots.txt tells crawlers what they may open, and the big ones follow it. llms.txt is only a suggestion of what to read." },
          { q: "Should I remove my schema?", a: "No. It still helps in normal Google results. Only remove it if it says something untrue." },
          { q: "Why does every AI checker ask for llms.txt?", a: "Because it is easy to check. An easy check is not the same as an important one." },
        ] },
      ],
    },
  ],
  sources: [
    { label: "Ahrefs: llms.txt study", href: LLMS, note: READ },
    { label: "Ahrefs: schema and AI citations", href: SCHEMA, note: READ },
    { label: "Google: optimizing for generative AI features", href: GOOGLE, note: READ },
  ],
  related: ["what-is-geo", "how-ai-picks-brands", "get-on-the-pages-ai-cites"],
};
