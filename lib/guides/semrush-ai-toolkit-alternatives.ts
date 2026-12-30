import type { Guide } from "@/lib/docs/types";
import { shot } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, orderNote, tool, toolSources } from "./tools";

export const guide: Guide = {
  slug: "semrush-ai-toolkit-alternatives",
  title: "7 Semrush AI Toolkit alternatives: pay for AI tracking without the SEO suite",
  seoTitle: "7 Semrush AI Toolkit alternatives from $29 (Dec 2026)",
  description: "The Semrush AI Visibility Toolkit is $99 a month per domain, billed yearly, for 25 prompts. Compare 7 alternatives with monthly prices, limits and screenshots.",
  excerpt: "Semrush gives you 25 AI prompts for $99 a month and asks for a year up front. If you do not live in Semrush, you can get more for less. Here are seven options, and the cases where you should stay.",
  category: "Alternatives",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `Prices and limits come from each company's own page or help center, read on ${CHECKED}. We did not test every product by hand, so there are no scores. Prominelle is our own product.`,
  verdict: [
    { label: "Another SEO suite", text: "**Ahrefs Brand Radar**, from $50 for your own prompts." },
    { label: "Same 25 questions, lower price", text: "**HubSpot AEO** ($50, six engines). **Prominelle** ($29, ours, weekly, with drafted fixes)." },
    { label: "Most prompts for about $99", text: "**SE Visible**: 75 daily prompts for $89. **LLMrefs**: 500 weekly for $79." },
    { label: "Marketing team", text: "**Peec AI** ($95): daily analytics and unlimited users." },
    { label: "Stay with Semrush if", text: "You use its SEO tools every week, or you research topics and rivals more than your own brand." },
  ],
  sections: [
    {
      id: "why",
      title: "What the Semrush AI toolkit costs, and its limits",
      blocks: [
        shot("semrush-pricing", "Semrush AI Visibility Base at 99 dollars a month per domain, billed annually", "Semrush's AI plan on December 30, 2026."),
        { t: "p", text: "The toolkit has two sides. The research side is generous: up to 300 brand reports and 1,000 prompt searches a day. The tracking side is small: 25 of your own prompts on one domain." },
        { t: "table", head: ["What you may need", "Extra cost on Semrush"], rows: [
          ["50 more prompts", "$60 a month"],
          ["A second domain", "$99 a month"],
          ["A second person", "Paid. Its price page and its help center give different amounts, so ask"],
          ["A free trial", "Not offered for this toolkit"],
          ["Paying month to month", "The listed $99 is for yearly billing"],
        ] },
        { t: "p", text: "So people leave for one of three reasons. They only want to track their own product. They have several people or brands. Or they do not want to pay for a year of something they could not try." },
      ],
    },
    {
      id: "table",
      title: "Semrush AI Toolkit alternatives compared",
      blocks: [
        { t: "table", head: ["Tool", "Starts at", "Your own questions", "Checks", "Try before you pay"], rows: [
          ["Semrush AI toolkit", "$99, yearly", "25", "Daily", "No"],
          ["[Ahrefs Brand Radar](#tool-ahrefs-brand-radar)", "$50", "2,500 checks", "You choose", "Free preview"],
          ["[HubSpot AEO](#tool-hubspot-aeo)", "$50", "25", "Not stated", "Trial, no card"],
          ["[SE Visible](#tool-se-visible)", "$89", "75", "Daily", "14 days"],
          ["[LLMrefs](#tool-llmrefs)", "$79", "500", "Weekly", "7 days"],
          ["[Prominelle](#tool-prominelle)", "$29", "25", "Weekly", "Free scan, no card"],
          ["[Peec AI](#tool-peec-ai)", "$95", "50", "Daily", "Trial"],
          ["[Rankscale](#tool-rankscale)", "$99", "Up to 4,800 answers", "You choose", "7 days"],
        ] },
      ],
    },
    {
      id: "tools",
      title: "The seven alternatives",
      blocks: [
        orderNote("Closest to Semrush first, then tools that only track, then the ones that do another job."),
        tool("ahrefs", {
          bestFor: "SEO people who are open to another suite",
          body: [
            "This is the closest match in spirit. Ahrefs splits what Semrush bundles: custom prompts from $50, and a big prompt index from $199. The first is cheaper than Semrush for tracking. The second costs more, and covers 625 million prompts.",
          ],
          pros: ["Eight engines for your own prompts", "You set how often each engine is checked", "A few prompts are free in every paid Ahrefs plan"],
          cons: ["Research index costs extra", "No drafted fixes in Brand Radar"],
        }),
        tool("hubspot", {
          bestFor: "teams that want something simple and complete",
          body: [
            "Also 25 prompts, at half the price, with Claude and Perplexity in the six engines. It gives prioritized advice in plain words. You do not need another HubSpot plan.",
          ],
          pros: ["Six engines for $50", "Trial without a card", "Included in Marketing Hub Pro and Enterprise"],
          cons: ["Three engines in public beta", "Few details on how often it checks"],
        }),
        tool("sevisible", {
          bestFor: "more daily prompts for less money",
          body: [
            "SE Visible comes from SE Ranking, another long-time SEO company. For $10 less than Semrush you get three times the prompts, five projects and unlimited seats. It also adds SEO data to each cited source.",
          ],
          pros: ["75 daily prompts", "Unlimited seats and API", "14-day trial"],
          cons: ["Agents are still in beta", "One location per project on Basic"],
        }),
        tool("llmrefs", {
          bestFor: "keeping your SEO habits",
          body: [
            "You add keywords, not questions, and LLMrefs builds the prompts. If you exported a keyword list from Semrush, you can start with it the same day.",
          ],
          pros: ["500 prompts for $79", "Every supported engine included", "API and CSV export"],
          cons: ["Weekly refresh", "Less control over exact wording"],
        }),
        tool("prominelle", {
          bestFor: "people who want to fix their visibility, not research a market",
          body: [
            "Prominelle tracks the same number of questions as Semrush's plan and costs $70 a month less. It checks them weekly on Pro. What you get in return is the work: a ranked list with drafts for pages, emails and corrections, and a check of the same questions afterwards.",
            "It has no keyword or backlink tools and no prompt volumes. If those are why you opened Semrush, look at Ahrefs instead. See the full [Prominelle vs Semrush](/compare/semrush) page.",
          ],
          pros: ["Monthly billing", "Drafts and a before-and-after check", "Three brands on the $99 plan"],
          cons: ["No market database", "No Perplexity", "Weekly checks on Pro"],
        }),
        tool("peec", {
          bestFor: "marketing teams that only care about AI search",
          body: [
            "Peec does one thing, and in our tracking it is the tool AI apps name most: 76% of 353 answers. You get daily data, claim checks and an Actions view, and the whole team can log in.",
          ],
          pros: ["Deep analytics", "Unlimited users", "MCP on every plan"],
          cons: ["Three engines at a time", "No SEO data"],
        }),
        tool("rankscale", {
          bestFor: "many engines and many brands",
          body: [
            "The price is the same as Semrush's, and the shape is the opposite: over 20 engines, ten brand dashboards and 50 page audits, paid monthly. You bring the plan, it brings the data.",
          ],
          pros: ["20+ engines on every plan", "10 brands for $99", "Unused credits roll over"],
          cons: ["Takes time to learn", "API from $229"],
        }),
      ],
    },
    {
      id: "what-you-lose",
      title: "What you lose when you leave Semrush",
      blocks: [
        shot("semrush-competitors", "Semrush competitor research card with topics, mentions, difficulty and AI volume for three brands", "Research on any brand is what most alternatives lack. Illustration from Semrush's product page, December 30, 2026."),
        { t: "list", items: [
          "**Instant research.** Type any domain, see its AI mentions. Of the seven tools above, only Ahrefs does this at scale.",
          "**Prompt volumes and difficulty.** They are estimates, but useful for choosing topics.",
          "**One login for SEO and AI.** If your report covers both, a second tool means copying numbers.",
        ] },
        { t: "p", text: "If two of these matter to you, stay. If none does, you are paying for a library and using one shelf." },
      ],
    },
    {
      id: "switch",
      title: "How to switch without losing your history",
      blocks: [
        { t: "list", ordered: true, items: [
          "**Copy your 25 prompts, word for word.** A changed question starts a new line.",
          "**Export or screenshot your last three months.** Note mention rate, position and top sources.",
          "**Run both tools for two weeks.** They will not show the same number, because they ask at different times and count differently. Write down the gap.",
          "**Check your renewal date.** The plan is billed yearly, so put a reminder a month before it.",
        ] },
        { t: "callout", tone: "tip", title: "Get a second opinion for free", text: "[Run one Prominelle scan](/scan) with the same questions and compare it with your Semrush report." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "What is the cheapest alternative to the Semrush AI toolkit?", a: "Prominelle Pro at $29 a month for 25 weekly questions. OtterlyAI Lite is also $29, for about 20 daily ones." },
          { q: "Is Ahrefs Brand Radar cheaper than Semrush for AI tracking?", a: "For your own prompts, yes: from $50 a month against $99. For market research, Ahrefs' index starts at $199, and Semrush includes research in the $99 toolkit." },
          { q: "Can I use a Semrush alternative just for AI and keep Semrush for SEO?", a: "Yes, and it is common sense if you only need tracking. Your SEO plan does not depend on the AI toolkit." },
          { q: "Which alternative has the most AI engines?", a: "Rankscale lists more than 20 apps and models on every plan. Most small teams need three to six." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("semrush", "prominelle", "ahrefs", "hubspot", "llmrefs", "sevisible", "peec", "rankscale"),
    { label: "Semrush knowledge base: AI Visibility Toolkit", href: "https://www.semrush.com/kb/1493-ai-visibility-toolkit", note: `limits and add-ons, read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["ahrefs-brand-radar-alternatives", "ai-visibility-tool-pricing", "searchable-alternatives"],
};
