import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "glossary",
  group: "reference",
  title: "Glossary",
  lead: "Every term you'll meet in Spotlit, in one plain sentence each.",
  icon: "docs",
  updated: "2026-10-01",
  achieve: [
    "Look up any label you see in the app.",
    "Tell similar-sounding numbers apart.",
  ],
  sections: [
    {
      id: "answers-and-questions",
      title: "Answers and questions",
      blocks: [
        {
          t: "table",
          head: ["Term", "Meaning"],
          rows: [
            ["AI answer", "What Spotlit's AI model wrote for one question in one scan, from a live web search."],
            ["Spotlit AI · live web search", "The label for our engine. It is not ChatGPT, Perplexity, Claude, Gemini or Google AI Overviews."],
            ["Prompt", "A buyer question we ask AI, such as “best email tool for small shops”. Also called a buying question."],
            ["Buying question", "A prompt that asks for a recommendation without naming any brand."],
            ["Brand question", "The one prompt about your brand by name. Always included, and left out of the visibility score."],
            ["Question type", "The kind of prompt: Discovery, Audience, Use case, Problem, Comparison, Alternatives, Your brand or Your questions."],
            ["Topics", "The question types, used to group prompts on Prompts."],
            ["Run", "One answer to one prompt. A scan produces several runs."],
            ["Market", "The country the search leans to and the language the answer is written in."],
            ["Locked questions", "After a site's first scan, its questions and market stay the same so later scans compare fairly."],
          ],
        },
      ],
    },
    {
      id: "visibility-numbers",
      title: "Visibility numbers",
      blocks: [
        {
          t: "table",
          head: ["Term", "Meaning"],
          rows: [
            ["Mention", "An answer names your brand somewhere in its text."],
            ["Position", "Your place when an answer lists brands. #1 means named first."],
            ["Average position", "Your mean place across the answers that ranked you. Lower is better."],
            ["Visibility rate", "The share of answers that named you, from 0 to 100%."],
            ["Visibility score", "A 0–100 summary of one scan that also rewards being named near the top."],
            ["Share of voice", "Your share of all brand mentions in the answers."],
            ["Blind spot", "A prompt where no answer named you."],
            ["Found in answers", "A brand you didn't list as a competitor, but that the answers ranked at least twice."],
            ["Visibility map", "A chart placing brands by how often they're named and how often they're in the top 3."],
            ["AI Radar", "A chart where brands named more often sit closer to the centre."],
            ["Run-to-run spread", "How much results vary when the same question is asked several times."],
          ],
        },
      ],
    },
    {
      id: "sources-terms",
      title: "Sources",
      blocks: [
        {
          t: "table",
          head: ["Term", "Meaning"],
          rows: [
            ["Source", "A web page an answer was built from."],
            ["Citation", "One use of a page as a source in an answer. Not a click, and not always a link to you."],
            ["Citation share", "A brand's own website's share of all citations."],
            ["Your citation rank", "Where your own site ranks among all cited sites."],
            ["Gap", "A cited site that isn't yours or a rival's and doesn't mention you yet."],
            ["Gap score", "0–100: how much a gap matters, mostly from how often it's cited and partly from how many prompts use it."],
            ["Kind of site", "Review site, Community, List / comparison, Reference, Other website, Competitor site or Your site."],
          ],
        },
      ],
    },
    {
      id: "improve-terms",
      title: "Improving and site checks",
      blocks: [
        {
          t: "table",
          head: ["Term", "Meaning"],
          rows: [
            ["Recommendation", "A suggested change, ranked by likely impact, with a draft."],
            ["Worklist", "The recommendations you chose to do."],
            ["Fix result", "The before-and-after record saved when you mark a fix done."],
            ["Fan-out", "The short web searches an AI assistant runs before it answers."],
            ["Predicted", "Made by our AI model as an estimate, not captured from an AI app."],
            ["AI crawler", "A bot an AI company uses to fetch web pages. Grouped as search, user or training crawlers."],
            ["robots.txt", "A file on your site that tells crawlers what they may read."],
            ["llms.txt", "An optional file that summarises your site for AI tools. Not a proven ranking lever."],
            ["Structured data (JSON-LD)", "Code that labels a page's content for machines, for example as a product or FAQ."],
            ["Site check", "A check, run on its own after every scan, of whether AI crawlers can reach your site and your pages are readable. A result is kept for 7 days."],
            ["Readiness score", "0–100 per page: how easily AI can read it. 70+ is Ready."],
          ],
        },
      ],
    },
    {
      id: "account-terms",
      title: "Account and tracking",
      blocks: [
        {
          t: "table",
          head: ["Term", "Meaning"],
          rows: [
            ["Scan", "One full run of all a brand's prompts. Counts toward your monthly limit."],
            ["Tracking", "Automatic re-scans of a brand about once a week."],
            ["Re-scan", "A scan run by tracking, with the same locked questions."],
            ["Brand", "A website you scan. Every app page shows one brand at a time."],
            ["Fair use", "The monthly scan limit: 1 on the free scan, 100 on Pro, re-scans included."],
          ],
        },
      ],
    },
  ],
  seeAlso: ["core-concepts", "method", "faq"],
};
