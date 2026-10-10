import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "sources",
  group: "visibility",
  title: "Sources",
  lead: "Sources shows the web pages AI answers are built from, and the ones that don't mention you yet.",
  icon: "sources",
  updated: "2026-10-01",
  appPath: "/app/sources",
  achieve: [
    "See which sites shape the answers in your category.",
    "Find the gaps worth getting listed on, highest score first.",
    "Know how to get onto each kind of site.",
  ],
  sections: [
    {
      id: "why-sources-matter",
      title: "Why sources matter",
      blocks: [
        { t: "p", text: "AI answers repeat what the pages they read say. If the pages behind an answer don't mention you, the answer is unlikely to either. Sources shows those pages, so you know where to show up." },
        { t: "figure", fragment: "sources", caption: "Sample only: the pages AI read for the fictional brand Acme Email, and whether each one mentions it." },
      ],
    },
    {
      id: "headline-numbers",
      title: "The headline numbers",
      blocks: [
        {
          t: "kv",
          rows: [
            ["Pages cited", "Distinct pages the answers in this range were built from, and the total citations."],
            ["Sites", "Distinct websites behind those pages."],
            ["Sites on your side", "Cited sites (not yours, not a rival's) where your brand appears."],
            ["Your citation rank", "Where your own website ranks among all cited sites, by how often it was cited."],
          ],
        },
      ],
    },
    {
      id: "what-ai-reads",
      title: "What AI reads, by kind of site",
      blocks: [
        { t: "p", text: "The **What AI reads** card groups citations by kind of site. The kind tells you how to get on it:" },
        {
          t: "table",
          head: ["Kind", "How to get on it"],
          rows: [
            ["Review site", "Ask customers for reviews and complete your profile."],
            ["Community", "Answer real threads helpfully and say who you are."],
            ["List / comparison", "Pitch the author to add you, with a reason to include you."],
            ["Reference", "Make sure your facts there are complete and correct."],
            ["Other website", "Reach out with something useful to their readers."],
            ["Competitor site", "A rival's own page. You can't get listed there; publish a better answer of your own."],
            ["Your site", "Your own pages. Keep them clear and current."],
          ],
        },
      ],
    },
    {
      id: "the-table",
      title: "The sources table",
      blocks: [
        { t: "p", text: "Three tabs: **Sites**, **Pages** and **Gaps**. Filter by **Your site**, **Mention you**, **Competitor sites** or **Gaps**, or search. Expand a site to see its pages and the prompts that used them. **Export** downloads the current tab as a CSV file." },
        { t: "p", text: "Each row carries a tag: **Your site**, **Competitor**, **Mentions you** or **Gap**. A gap is a cited site that isn't yours or a rival's and doesn't mention you yet." },
        {
          t: "callout",
          tone: "tip",
          title: "Gap score",
          text: "Gaps are sorted by a **Gap score** from 0 to 100. It is mostly how often AI cites the site, and partly how many of your prompts lean on it. A site behind five questions beats one cited five times for a single question.",
        },
      ],
    },
    {
      id: "what-moved",
      title: "What moved",
      blocks: [
        { t: "p", text: "**What moved** compares the latest scan with the one before. Tabs: **Most cited**, **New**, **Gaining**, **Steady**, **Slipping** and **Dropped**. It needs at least two scans of the brand." },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Is a citation the same as a link to my site?", a: "No. A citation means the answer used that page as a source. It doesn't mean anyone clicked it, and the page may not link to you." },
            { q: "How do you know if a page mentions me?", a: "We check the text the search returned for that page for your brand name. A page that mentions you only in an image or deep in a long page can be missed." },
            { q: "Is there a row limit?", a: "No. You see every cited site and page." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["recommendations", "competitors", "core-concepts"],
};
