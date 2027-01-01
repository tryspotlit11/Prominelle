import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, toolSources } from "./tools";

const READ = "December 31, 2026";

export const guide: Guide = {
  base: "/compare",
  slug: "llmrefs",
  title: "Prominelle vs LLMrefs: start from questions or from keywords?",
  seoTitle: "Prominelle vs LLMrefs: $29 or $79? (checked Dec 2026)",
  description: "LLMrefs is $79 for 500 prompts built from your keywords, on every AI engine it has. Prominelle is $29 for 25 buyer questions and drafted fixes. Compare both.",
  excerpt: "LLMrefs turns your keywords into prompts and tracks them in many AI engines for one price. Prominelle asks your buyers' questions in three apps and drafts what to do next. They suit different people.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-16",
  updated: "2026-12-31",
  author: AUTHOR,
  basis: `We make Prominelle. LLMrefs facts come from its homepage and pricing section, read again on ${READ}. We did not run a paid LLMrefs account.`,
  verdict: [
    { label: "Choose LLMrefs if", text: "You do SEO, you already have a keyword list, and you want many prompts, engines and projects in one price." },
    { label: "Choose Prominelle if", text: "You are a founder or marketer who wants to know what to do this week, with a draft." },
    { label: "Price", text: "LLMrefs **$79**, one plan. Prominelle **$29 or $99**." },
    { label: "Watch out for", text: "LLMrefs marks $79 as “Limited time only”. Ask how long you keep that price." },
    { label: "Free first look", text: "LLMrefs: free account and a 7-day trial. Prominelle: one full scan, no card." },
  ],
  sections: [
    {
      id: "difference",
      title: "The real difference: keywords or questions",
      blocks: [
        { t: "p", text: "LLMrefs says it plainly on its homepage: you track keywords, not prompts. You type a keyword such as “expense software”, and it writes a set of prompts and adds the results together. For someone who thinks in keywords, that is quick." },
        shot("llmrefs-dashboard", "LLMrefs keyword report with brand rankings, share of voice, position and citations", "LLMrefs: one keyword, many prompts, one ranking. From its website, December 30, 2026."),
        { t: "p", text: "Prominelle works on single questions. You see the exact question, the full answer, every brand in it and every page behind it. You can edit the list. It is slower to scale and easier to explain to a colleague." },
        shot("prominelle-who-gets-named", "Prominelle report showing which brands AI names for each buyer question", "Prominelle: each buyer question, and who was named. A real scan of Tally, a public brand that is not our customer."),
      ],
    },
    {
      id: "table",
      title: "Prominelle vs LLMrefs at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "LLMrefs"], rows: [
          ["Price", "$29 (Pro) or $99 (Growth)", "$79, one plan"],
          ["What you track", "25 or 50 buyer questions", "500 prompts, made from your keywords"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "Those three, plus AI Overviews, Perplexity, Claude, Grok, Copilot, Meta AI and DeepSeek"],
          ["Checks", "Weekly on Pro, daily on Growth", "Weekly reports, by its pricing section"],
          ["Ranked fixes with drafts", "Yes", "Not listed. Content gaps and sources are"],
          ["Before-and-after check per fix", "Yes", "Not listed"],
          ["Projects", "1 or 3 brands", "Unlimited"],
          ["Seats", "1 or 3", "Unlimited"],
          ["Countries", "34", "50+"],
          ["Prompt volume estimates", "No", "Yes, monthly"],
          ["API", "No public API", "Yes, with CSV export"],
          ["MCP", "Yes", "Not listed in the plan"],
          ["Try it", "Free scan, no card", "7-day trial, free account"],
        ] },
      ],
    },
    {
      id: "value",
      title: "Which is better value?",
      blocks: [
        { t: "p", text: "For volume, LLMrefs, and it is not close: 500 prompts with every engine for $79. We offer 25 questions for $29. If you manage several sites or report to clients, the unlimited projects and seats settle it." },
        { t: "p", text: "For one product, volume can work against you. Five hundred prompts give you many rows and no order. Ask who will read them. If the answer is “me, on Sunday night”, a short list with drafts gets more done." },
      ],
    },
    {
      id: "after",
      title: "What you do with the result",
      blocks: [
        { t: "p", text: "LLMrefs shows the pages AI cites and the content gaps, and it adds small free tools such as a crawlability checker and a Reddit thread finder. You plan the work." },
        { t: "p", text: "Prominelle ranks the work and writes the first version: a page, an email to a site that leaves you out, or a correction. When it is live, the same questions are asked again." },
        shot("prominelle-fixes", "Prominelle worklist with drafts, statuses and a before and after comparison", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "**Better at this: Prominelle** for doing the work, **LLMrefs** for research across many topics." },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "LLMrefs", domain: "llmrefs.com", points: ["You are an SEO with keyword lists", "You run many sites", "You need Perplexity, Claude or Copilot", "You want an API and CSV exports"] },
          { name: "Prominelle", domain: "prominelle.com", points: ["You run one SaaS or online business", "You want to see each full answer", "You want drafts, not only gaps", "$29 fits better than $79"] },
        ] },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How much does LLMrefs cost?", a: "There is one plan at $79 a month, with 500 prompts, every engine it supports, and unlimited projects and team members. The page labels the price “Limited time only”." },
          { q: "Does LLMrefs track daily or weekly?", a: "Its pricing section lists weekly reports that refresh automatically. An older page of theirs mentions daily runs, so ask before you rely on daily data." },
          { q: "Is LLMrefs good for a single SaaS product?", a: "Yes, if you are comfortable turning data into a plan. If you want the plan made for you, compare it with a tool that drafts fixes, ours or [another one](/blog/ai-visibility-tools-that-give-fixes)." },
        ] },
      ],
    },
  ],
  sources: [...toolSources("prominelle"), { label: "LLMrefs homepage and pricing", href: "https://llmrefs.com/pricing", note: `read ${READ}` }, { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET }],
  related: ["ai-visibility-tool-pricing", "affordable-ai-visibility-tools", "semrush-ai-toolkit-alternatives"],
};
