import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, toolSources } from "./tools";

export const guide: Guide = {
  base: "/compare",
  slug: "se-visible",
  title: "Prominelle vs SE Visible: more questions a day or more help each week?",
  seoTitle: "Prominelle vs SE Visible: prices, limits, features",
  description: "SE Visible starts at $89 with 75 daily prompts on 5 AI engines. Prominelle starts at $29 with ranked, drafted fixes. Compare plans, sources and screenshots.",
  excerpt: "SE Visible, from the makers of SE Ranking, gives you a lot of daily data for $89. Prominelle gives you fewer questions and finished fixes from $29. Here is a fair look at both.",
  category: "Comparison",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We make Prominelle. SE Visible facts come from its homepage, pricing page and sources page, read on ${CHECKED}. We did not run a paid SE Visible account.`,
  verdict: [
    { label: "Choose Prominelle if", text: "You want to spend less, and you want the next fix written for you." },
    { label: "Choose SE Visible if", text: "You need 75 or more questions a day, or several projects." },
    { label: "Price", text: "Prominelle **$29 or $99**. SE Visible **$89, $189 or $399** monthly." },
    { label: "Watch out for", text: "SE Visible's page opens on **yearly** prices ($71, $151, $319). Switch it to monthly before you compare." },
    { label: "Free first look", text: "Prominelle: one scan, no card. SE Visible: a 14-day trial." },
  ],
  sections: [
    {
      id: "who-makes-it",
      title: "Who is behind SE Visible?",
      blocks: [
        { t: "p", text: "SE Visible is made by SE Ranking, an established SEO company. It is a separate product with its own price. That background shows in one useful place: next to each source AI cites, you also see SEO data such as traffic, domain trust and backlinks." },
        { t: "p", text: "Prominelle comes from the other side. We are a small team, and we built it for people who do not have an SEO specialist. So the screens are simpler and the output is a task, not a table." },
      ],
    },
    {
      id: "table",
      title: "Prominelle vs SE Visible at a glance",
      blocks: [
        { t: "table", head: ["", "Prominelle", "SE Visible"], rows: [
          ["Starting price", "$29 a month (Pro)", "$89 a month (Basic)"],
          ["Next plan", "$99 a month (Growth)", "$189 a month (Core)"],
          ["Tracked questions", "25 or 50", "75, 200 or 1,000"],
          ["AI apps", "ChatGPT, Google AI Mode, Gemini", "Those three, plus AI Overviews and Copilot. Claude on Agency"],
          ["Checks", "Weekly on Pro, daily on Growth", "Daily"],
          ["Ranked fixes with drafts", "Yes", "Gap scores. Agents in beta flag gaps"],
          ["AI-written articles", "5 or 15 a month", "None listed"],
          ["Before-and-after check", "Yes", "Change against the previous period"],
          ["Projects", "1 or 3 brands", "5, 10 or 30"],
          ["Countries", "Any of 34", "1 location per project on Basic, unlimited from Core"],
          ["Seats", "1 or 3", "Unlimited"],
          ["MCP", "Yes", "Yes"],
          ["API", "No public API", "Yes, on every plan"],
          ["Try it", "Free scan, no card", "14-day trial"],
        ] },
      ],
    },
    {
      id: "sources",
      title: "Finding pages that leave you out",
      blocks: [
        { t: "p", text: "Both tools think this is the most useful part of AI tracking. We agree with SE Visible here. If a page names three rivals and not you, and AI keeps reading it, that page is worth an email." },
        shot("se-visible-sources", "SE Visible sources table with coverage, AI answers, whether your brand is mentioned and a gap score per page", "SE Visible's sources with a gap score. From its website, December 30, 2026."),
        { t: "p", text: "SE Visible multiplies how often a page is used by how many competitors it names. The result is the gap score. You can filter by page type and see SEO data for the site." },
        shot("prominelle-sources", "Prominelle cited pages, site tags, ranked gaps with scores and sources that started or stopped being cited", "Prominelle: every page AI cited, how often, and where you are missing. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "Prominelle ranks gaps too. Then it moves the best ones into your worklist with a pitch written. **Better at this: SE Visible** for research, **Prominelle** for getting the email out." },
      ],
    },
    {
      id: "volume",
      title: "How much data you get",
      blocks: [
        shot("se-visible-pricing", "SE Visible plans: Basic 89, Core 189 and Agency 399 dollars a month with tracked prompts and answers per month", "SE Visible's plans with monthly billing, December 30, 2026."),
        { t: "stats", items: [
          { value: "11,250", label: "answers a month on SE Visible Basic, $89" },
          { value: "4,500", label: "answers a month on Prominelle Growth, $99" },
          { value: "325", label: "answers a month on Prominelle Pro, $29" },
        ] },
        { t: "p", text: "SE Visible is simply better value if you count answers. Its plan runs every question on all five engines every day. Ours runs fewer questions on three apps. Ours are rounded from questions × apps × checks." },
        { t: "p", text: "Do you need 11,250 answers? If you sell one product, the first 25 questions usually show the same three or four gaps that 75 would. If you sell in many categories, more questions really do teach you more." },
      ],
    },
    {
      id: "fixes",
      title: "From gap to done",
      blocks: [
        shot("prominelle-fixes", "Prominelle worklist with drafts, statuses and a before and after comparison", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
        { t: "p", text: "SE Visible says on its own homepage that its agents only flag gaps for now, and that a full workflow is being built. That is honest of them. Today you find the gap there and do the work somewhere else." },
        { t: "p", text: "In Prominelle the work happens in the same place: a draft, a status, a check that the change is live, and a comparison. **Better at this: Prominelle.**" },
      ],
    },
    {
      id: "choose",
      title: "Which should you choose?",
      blocks: [
        { t: "choose", items: [
          { name: "Prominelle", domain: "prominelle.com", points: ["You have one product and a small budget", "You want drafts for pages and emails", "You want proof after each fix", "Nobody on the team reads SEO reports"] },
          { name: "SE Visible", domain: "seranking.com", points: ["You track 75 or more questions", "You need Copilot or AI Overviews", "You run up to 30 projects", "You want API access without a big plan"] },
        ] },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "How much does SE Visible cost?", a: "Basic is $89, Core $189 and Agency $399 a month with monthly billing. Paid yearly, they work out at $71, $151 and $319 a month." },
          { q: "Is SE Visible the same as SE Ranking?", a: "No. The same company makes both. SE Ranking is for classic SEO and SE Visible is for AI answers." },
          { q: "Do AI engines count against the prompt limit?", a: "Not on SE Visible. A question counts once per location, and all engines in the plan check it. Prominelle works the same way with its three apps." },
          { q: "Which one is cheaper for one brand?", a: "Prominelle Pro at $29, with weekly checks. For daily checks, SE Visible Basic at $89 costs less than Prominelle Growth at $99 and includes more questions." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("sevisible", "prominelle"),
    { label: "SE Visible homepage and FAQ", href: "https://visible.seranking.com/", note: `read ${CHECKED}` },
    { label: "SE Visible: sources analysis", href: "https://visible.seranking.com/ai-sources/", note: `read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["ai-visibility-tool-pricing", "ai-visibility-tools-for-small-businesses", "see-which-websites-chatgpt-cites"],
};
