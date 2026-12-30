import type { Guide } from "@/lib/docs/types";
import { shot, shotFile } from "./shots";
import { ANSWER_SET, AUTHOR, CHECKED, orderNote, tool, toolSources } from "./tools";

export const guide: Guide = {
  slug: "scrunch-alternatives",
  title: "7 Scrunch alternatives for teams that do not need all of Scrunch",
  seoTitle: "7 Scrunch AI alternatives from $29 (Dec 2026 prices)",
  description: "Scrunch Core is $250 a month, and Agent Pages, SSO and API need Enterprise. Compare 7 Scrunch alternatives by price, engines and bot tracking, with screenshots.",
  excerpt: "Scrunch does three jobs: it watches AI answers, writes pages, and serves AI agents. Most teams need one or two of them. Here is who does each job for less.",
  category: "Alternatives",
  cover: "rank",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `Prices and limits come from each tool's own page, read on ${CHECKED}. We have not run a Scrunch account, and we do not score tools by hand. Prominelle is ours.`,
  verdict: [
    { label: "Same buyer, more research", text: "**Profound** (custom), if you need enterprise security too." },
    { label: "Most answers per dollar", text: "**Rankscale Pro+** ($229): up to 12,000 answers and 25 brands." },
    { label: "Content is the main job", text: "**Searchable** ($125): 20 articles and 200 audits a month." },
    { label: "Small budget", text: "**OtterlyAI** ($29) for daily numbers, **Prominelle** ($29, ours) for fixes." },
    { label: "Stay with Scrunch if", text: "You want to see AI agents on your site and serve them special pages." },
  ],
  sections: [
    {
      id: "three-jobs",
      title: "What you pay Scrunch for",
      blocks: [
        shot("scrunch-pricing", "Scrunch Core at 250 dollars a month next to the custom Enterprise plan", "Scrunch's plans on December 30, 2026."),
        { t: "table", head: ["Job", "In Core ($250)", "Only in Enterprise"], rows: [
          ["Watch AI answers", "15,000 responses, 8 engines, 1 brand, 5 seats", "Unlimited brands and seats, Claude as an add-on"],
          ["Improve and write", "10 pages improved, 10 written, 10 citation targets a month", "More volume"],
          ["Serve AI agents", "Agent traffic report for 1 domain", "Agent Pages, API, SSO"],
        ] },
        { t: "p", text: "Go through the three rows and be strict. If only the first matters, you can pay a third of the price or less. If the third is why you came, few tools serve pages to agents, though Peec and Profound also report bot visits." },
      ],
    },
    {
      id: "table",
      title: "Scrunch alternatives compared",
      blocks: [
        { t: "table", head: ["Tool", "Starts at", "Watch", "Write", "Bot access or traffic"], rows: [
          ["Scrunch", "$250", "15,000 responses, 8 engines", "10 + 10 pages", "Traffic, 1 domain"],
          ["[Profound](#tool-profound)", "Custom", "Up to 11 engines", "Agents", "Crawler analytics"],
          ["[Peec AI](#tool-peec-ai)", "$95", "50 questions, 3 engines", "Through MCP", "AI bot visits per page"],
          ["[Rankscale](#tool-rankscale)", "$99", "4,800 answers, 20+ engines", "No", "Page audits"],
          ["[Searchable](#tool-searchable)", "$125", "100 questions, 3 engines", "20 articles", "Site audits"],
          ["[Geoptie](#tool-geoptie)", "$49", "15 questions, 4 engines", "Yes", "Audits"],
          ["[OtterlyAI](#tool-otterlyai)", "$29", "About 20 questions, 3 engines", "No", "Page audit"],
          ["[Prominelle](#tool-prominelle)", "$29", "25 questions, 3 engines", "5 articles + drafts", "Crawler access check"],
        ] },
      ],
    },
    {
      id: "tools",
      title: "The seven alternatives",
      blocks: [
        orderNote("Closest to Scrunch's three jobs first, then tools that do only one of them for less."),
        tool("profound", {
          bestFor: "enterprises",
          body: [
            "This is the usual other name on an enterprise shortlist. It has crawler analytics, prompt volumes, fact checks and agents. Scrunch at least shows a price for its first plan. Profound does not.",
          ],
          pros: ["Up to 11 engines", "SSO and SOC 2", "Crawler analytics"],
          cons: ["No public price", "No self-serve plan for brands"],
        }),
        tool("peec", {
          bestFor: "marketing teams that care about the why",
          body: [
            "Peec goes deep on sources, sentiment and claims. It has fewer engines per plan than Scrunch and no limit on users. In our own tracking AI apps named Peec in 76% of answers and Scrunch in 26%, so it is also the better-known name.",
          ],
          pros: ["Unlimited users", "Reports AI bot visits too", "$155 a month less than Scrunch Core"],
          cons: ["Three engines at a time", "50 questions on Starter"],
        }),
        tool("rankscale", {
          bestFor: "many engines and many brands",
          body: [
            "If Scrunch's eight engines are the draw, Rankscale lists over twenty. Pro+ at $229 gives you up to 12,000 answers, 25 dashboards and a REST API. Scrunch has the API on Enterprise only.",
          ],
          pros: ["20+ engines on every plan", "REST API at $229", "Credits roll over"],
          cons: ["No page writing listed", "Built for people who like data"],
        }),
        tool("searchable", {
          bestFor: "content teams",
          body: [
            "It writes twice as many pages as Scrunch Core for half the price, and audits 200 pages a month. You trade away engines: three are included, and the rest are add-ons.",
          ],
          pros: ["20 articles, 200 audits", "AI agent included", "API on every plan"],
          cons: ["Gemini and AI Mode cost extra", "No agent traffic report on its price page"],
        }),
        tool("geoptie", {
          bestFor: "covering several brands on a budget",
          body: [
            "Scrunch Core stops at one brand. Geoptie's $99 Professional plan has ten, with 100 questions, API, MCP and white-label reports. Claude is one of its engines at no extra cost.",
          ],
          pros: ["10 brands for $99", "API without an enterprise deal", "Content and audits on every plan"],
          cons: ["Four engines at a time", "15 questions on Starter"],
        }),
        tool("otterly", {
          bestFor: "plain daily tracking",
          body: [
            "If you only looked at Scrunch's monitoring tab, start here. Otterly shows coverage, position and sources every day, and its GEO audit checks which AI crawlers can read your site.",
          ],
          pros: ["$29", "12 engines to choose from", "Unlimited team members"],
          cons: ["Small volume on Lite", "No content writing listed"],
          image: shotFile("otterly-audit", "OtterlyAI GEO audit listing which AI crawlers a website allows or blocks", "OtterlyAI's GEO audit checks which AI crawlers can get in. From its product page, December 30, 2026."),
        }),
        tool("prominelle", {
          bestFor: "small teams that want to be named by AI in the first place",
          body: [
            "Scrunch makes a big site easier for machines. Prominelle asks an earlier question: does AI know you at all, and which pages would change that? You get a ranked list, drafts and a check afterwards.",
            "It covers the basic part of the third job. The site check tells you if AI crawlers can get in. It does not log visits or serve special pages. Compare them in detail in [Prominelle vs Scrunch](/compare/scrunch).",
          ],
          pros: ["About an eighth of the price", "Drafts for outreach as well as pages", "Free scan, no card"],
          cons: ["Three engines, not eight", "No agent traffic report", "25 to 50 questions"],
        }),
      ],
    },
    {
      id: "agent-pages",
      title: "Do you need pages made for AI agents?",
      blocks: [
        { t: "p", text: "This is Scrunch's most unusual feature, so think about it before you pay for it or drop it. Agent Pages gives AI bots a light version of your page. The idea is sound when your real pages are heavy, slow or built with code that bots cannot read." },
        { t: "p", text: "Most small SaaS sites do not have that problem. Test it first:" },
        { t: "list", ordered: true, items: [
          "Open an important page and turn JavaScript off in your browser. If you can still read the text, most bots can too.",
          "Run the [free AI crawler check](/tools/ai-crawler-check) to see if the main AI bots are allowed in.",
          "Look for a price, a clear description and the date on the page. Missing facts hurt more than heavy code.",
        ] },
        shot("prominelle-crawler-check", "Prominelle crawler check result showing that all six AI crawlers can reach the site", "Our free crawler check on prominelle.com, December 30, 2026."),
        { t: "p", text: "If the page is empty without JavaScript, ask your developer about server rendering. It fixes the problem for Google, for AI and for people." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "What is the cheapest Scrunch alternative?", a: "Prominelle Pro and OtterlyAI Lite, both $29 a month. Prominelle drafts fixes weekly. Otterly tracks daily." },
          { q: "Which Scrunch alternative tracks the most AI engines?", a: "Rankscale, with more than 20 apps and models on every plan from $99." },
          { q: "Which alternatives show AI bot traffic?", a: "Peec AI and Profound both list it. Many other tools only check if bots can reach your site, and Prominelle is one of those. Your server or CDN logs can also show bot visits." },
          { q: "Does Scrunch have a free plan?", a: "No. Core has a 7-day free trial, as of December 30, 2026." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("scrunch", "prominelle", "otterly", "geoptie", "peec", "rankscale", "searchable", "profound"),
    { label: "Scrunch: agent traffic", href: "https://scrunch.com/platform/agent-traffic/", note: `read ${CHECKED}` },
    { label: "How Prominelle collects answers", href: "/method", note: ANSWER_SET },
  ],
  related: ["profound-alternatives", "searchable-alternatives", "affordable-ai-visibility-tools"],
};
