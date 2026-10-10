import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "recommendations",
  group: "improve",
  title: "Recommendations",
  lead: "Recommendations lists the changes most likely to get you named in AI answers, highest impact first, each with a ready-to-use draft.",
  icon: "fix",
  updated: "2026-10-01",
  appPath: "/app/fix",
  achieve: [
    "Know where each recommendation comes from.",
    "Build a short worklist and mark fixes done.",
    "Use the drafts without over-trusting them.",
  ],
  sections: [
    {
      id: "where-they-come-from",
      title: "Where recommendations come from",
      blocks: [
        { t: "p", text: "Every scan creates suggestions from what it found: the gaps on [Sources](/docs/sources), and checks on your own site. Repeats are merged, rivals' own sites are left out, and the list is sorted by likely impact (**High**, **Medium** or **Low**)." },
        {
          t: "table",
          head: ["Type", "Example", "Comes from"],
          rows: [
            ["Outreach", "Get listed on a cited review or list site", "A gap the answers cite"],
            ["Community post", "Post in a cited community thread", "A gap the answers cite"],
            ["Crawler access", "Unblock AI crawlers in robots.txt", "A check on your site"],
            ["Structured data", "Add JSON-LD structured data", "A check on your site"],
            ["AI discovery file", "Add an llms.txt file", "A check on your site"],
          ],
        },
        { t: "p", text: "Gaps with a high gap score and blocked AI crawlers usually rank highest. Structured data and llms.txt rank lowest." },
      ],
    },
    {
      id: "work-the-list",
      title: "Work the list",
      time: "a few minutes",
      blocks: [
        {
          t: "steps",
          items: [
            { title: "Read the top suggestions", time: "1 minute", body: "**Suggested fixes** shows the highest impact first. More sit behind the button under the list." },
            { title: "Add to your worklist", time: "a few seconds", body: "Press **Add to worklist** on the ones you'll do. Press **Not relevant** on the rest." },
            { title: "Open the reasons and the draft", time: "1 to 2 minutes", body: "**Why we suggest this** shows **What we think**, **What we saw** and **What we couldn't check**. **Get the draft** gives you text or code to copy." },
            { title: "Mark it done", time: "a few seconds", body: "When the change is live, press **Mark done**. It moves to **Done** and gets a before-and-after record in [Fix results](/docs/fix-results)." },
          ],
        },
        { t: "figure", fragment: "fix", caption: "Sample only: a ranked worklist for the fictional brand Acme Email." },
      ],
    },
    {
      id: "honest-limits",
      title: "Honest limits",
      blocks: [
        { t: "callout", tone: "warn", title: "Drafts are a starting point", text: "Read and edit every draft before you use it. Outreach and community posts should sound like you, follow each site's rules, and say who you are." },
        { t: "p", text: "Studies have not shown that llms.txt or structured data, on their own, get a brand named more often. We suggest them because they are cheap and help machines read your site, not as proven ranking levers. Getting onto the sites AI already cites is usually the stronger move." },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Why do I see fixes for only one brand?", a: "The page follows the brand picked in the sidebar switcher. Switch brand to see its fixes." },
            { q: "Where is my next fix on Overview from?", a: "**Your next fix** on Overview is the top item from this list, or the top gap when the list is empty." },
            { q: "How do I get new recommendations?", a: "Run a new scan, or wait for the next weekly re-scan. Each scan adds suggestions from what it found." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["fix-results", "sources", "site-checks"],
};
