import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "athenahq",
  title: "Prominelle vs AthenaHQ: the founder's tool or the marketing department's?",
  seoTitle: "Prominelle vs AthenaHQ: free plan, price, engines",
  description: "AthenaHQ has a free plan with 300 credits, then jumps to $295 a month. Prominelle has a free scan, then $29. Compare engines, credits, fixes and screenshots.",
  excerpt: "Both let you start for free. The gap is what comes after: $29 a month on one side, $295 on the other. This page shows what the extra $266 buys, and when it is worth it.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle. AthenaHQ facts come from its homepage, platform page and plans page, read on ${CHECKED}. We did not run an AthenaHQ account.`,
  verdict: [
    { label: "Choose Prominelle if", text: "You are a small team and $295 a month is out of the question." },
    { label: "Choose AthenaHQ if", text: "You have a marketing department, many topics, and need 11 AI engines." },
    { label: "Price", text: "Prominelle **$29 or $99**. AthenaHQ **free**, then **$295**, then custom." },
    { label: "Watch out for", text: "AthenaHQ's free plan is **300 credits**, and one credit is one AI answer. That is 25 questions on 3 engines, four times." },
    { label: "Free first look", text: "Prominelle: one full scan, no card. AthenaHQ: the Essential plan." },
  ],
  sections: [
    {
      id: "free",
      title: "Start with the free plans",
      blocks: [
        { t: "p", text: "Most people arrive here because both tools say “free”. They mean different things." },
        { t: "table", head: ["", "Prominelle free scan", "AthenaHQ Essential"], rows: [
          ["What you get", "25 buyer questions, asked once", "$25 of credit, which is 300 answers"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "ChatGPT, Perplexity, AI Overviews, Gemini, Copilot"],
          ["Who picks the questions", "We suggest them from your website, you edit", "You set up prompts and topics"],
          ["What comes out", "Your rank, sources and a fix list", "Answer analysis, sources, recommendations and an agent"],
          ["Next step in price", "$29 a month", "$295 a month"],
        ] },
        { t: "p", text: "AthenaHQ's free plan is generous for a first look. Use it. Just know that the credits run out, and the next step is a big one." },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs AthenaHQ at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "AthenaHQ"], rows: [
          ["Paid plans", "$29 (Pro), $99 (Growth)", "$295 (Starter), custom (Enterprise)"],
          ["Volume", "25 or 50 questions", "3,600 answers a month on Starter"],
          ["AI engines", "3", "11 on Starter"],
          ["Checks", "Weekly or daily", "As often as your credits allow"],
          ["Ranked fixes with drafts", "Yes", "Yes, on-page and off-page actions"],
          ["Content writing", "5 or 15 articles a month", "Content optimization agent"],
          ["Before-and-after check", "Yes", "Measures assets after publishing"],
          ["Countries", "Any of 34", "One on Starter, many on Enterprise"],
          ["Seats", "1 or 3", "Unlimited"],
          ["API", "No public API", "Paid add-on on Starter"],
          ["SSO and audit log", "No", "Enterprise"],
          ["Shopify and Webflow", "No", "Yes"],
        ] },
      ],
    },
    {
      id: "analysis",
      title: "Analysis: AthenaHQ sees more",
      blocks: [
        shot("athenahq-competitors", "AthenaHQ heatmap of mention rates by topic for Figma, Adobe Express, Canva and three more design tools", "AthenaHQ's competitor heatmap. From its platform page, December 30, 2026."),
        { t: "p", text: "This heatmap is a good idea. Each row is a topic and each column a rival, so weak spots jump out. It makes sense once you have ten topics and six rivals. With one product and 25 questions, most of it would be empty." },
        shot("athenahq-sources", "AthenaHQ source rankings with citation rate, brand mention rate and responses influenced for each domain", "AthenaHQ's source ranking for a design brand: YouTube and Reddit first. December 30, 2026."),
        { t: "p", text: "Notice the top of that list. For a consumer brand like Canva, AI reads YouTube and Reddit a lot. Your market may look nothing like it. In [our own study of 16 software questions](/research/chatgpt-software-picks), ChatGPT's sources had no Reddit at all. Look at your own sources before copying anyone's plan." },
        { t: "p", text: "**Better at this: AthenaHQ.**" },
      ],
    },
    {
      id: "actions",
      title: "Actions: the same idea, two sizes",
      blocks: [
        shot("athenahq-actions", "AthenaHQ recommendation card with impact, effort, the reasoning and three suggested actions", "An AthenaHQ recommendation, from its platform page on December 30, 2026."),
        { t: "p", text: "AthenaHQ rates each opportunity by impact and effort, explains the reason and lists steps. Then it can pass the job between content, SEO and PR people. That is what a department needs." },
        shot("prominelle-fixes", "Prominelle worklist with a drafted email, statuses and a before and after result", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "Prominelle does the one-person version. There is no handover because you do all of it. You get a rank, a draft and a check." },
        { t: "p", text: "**Better at this: depends on your team size.** Under five people, simple wins." },
      ],
    },
    {
      id: "cost",
      title: "How far 3,600 credits go",
      blocks: [
        shot("athenahq-pricing", "AthenaHQ plan table comparing Starter at 295 dollars a month with 3,600 credits against custom Enterprise", "AthenaHQ's plan table, December 30, 2026."),
        { t: "p", text: "One credit is one AI answer. So divide:" },
        { t: "table", head: ["Setup on AthenaHQ Starter", "Credits a month"], rows: [
          ["40 questions, 3 engines, daily", "3,600"],
          ["75 questions, 11 engines, weekly", "About 3,570"],
          ["25 questions, 3 engines, weekly (Prominelle Pro's setup)", "About 325"],
        ] },
        { t: "p", text: "The last row is the point. If Pro's setup is all you need, you would use less than a tenth of what $295 buys. If you need the first two rows, Prominelle Growth gets close to the first for $99, and nothing we sell matches the second." },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["You are a founder or a team of up to three", "You want to keep the bill under $100", "You need clear tasks, not a workspace", "You sell in one or a few categories"] },
          { name: "AthenaHQ", domain: "athenahq.ai", points: ["Content, SEO and PR are separate people", "You need Claude, Copilot or Perplexity", "You run a Shopify or Webflow site at scale", "SSO or audit logs are required"] },
        ] },
        { t: "callout", tone: "tip", title: "Use both free offers", text: "Run the [Prominelle scan](/scan) and AthenaHQ's free credits on the same ten questions. You will know in a day which output you would act on." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Is AthenaHQ free?", a: "It has a free Essential plan with a $25 credit, which covers 300 AI answers. Ongoing use needs Starter at $295 a month." },
          { q: "How much does AthenaHQ cost?", a: "Starter is $295 a month with 3,600 credits, or about 17% less paid yearly. Enterprise is custom." },
          { q: "Is there a cheaper alternative to AthenaHQ?", a: "Yes. Prominelle and OtterlyAI both start at $29 a month. See [affordable AI visibility tools](/blog/affordable-ai-visibility-tools) for seven options up to $79." },
          { q: "Does Prominelle track as many engines as AthenaHQ?", a: "No. Prominelle covers three: ChatGPT, Google AI Mode and Gemini. AthenaHQ lists eleven on Starter." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("athenahq", "prominelle"),
    { label: "AthenaHQ platform", href: "https://athenahq.ai/platform", note: `read ${CHECKED}` },
    { label: "Our study of the pages ChatGPT cites", href: "/research/chatgpt-software-picks", note: "83 answers, December 15 to 25, 2026" },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["affordable-ai-visibility-tools", "scrunch-alternatives", "ai-visibility-tools-that-give-fixes"],
};
