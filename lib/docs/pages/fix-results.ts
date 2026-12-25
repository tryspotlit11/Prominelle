import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "fix-results",
  group: "improve",
  title: "Measure fixes and published pages",
  lead: "Compare how often ChatGPT names you before and after a fix. Everything you did is on Results.",
  icon: "check",
  updated: "2026-12-14",
  appPath: "/app/record",
  achieve: [
    "Start the before-and-after for a page you wrote in Content.",
    "Read the before and after numbers.",
    "Know when a page is working.",
  ],
  sections: [
    {
      id: "move-receipts",
      title: "Read a move receipt",
      blocks: [
        { t: "p", text: "Open [Recommendations](/app/moves), pick a tab and start at the top. AI writes the draft when you open one. After you send or publish it, press the button under “Mark it done”. The receipt compares repeat scans on the same questions with the baseline taken before the fix." },
        { t: "p", text: "A receipt can show an improvement, a drop, no change, or too little data to tell. The result describes what happened after you shipped." },
      ],
    },
    {
      id: "start",
      title: "Start a record",
      blocks: [
        { t: "p", text: "Write a page in [Content](/app/content), publish it on your own website, then open the page's **Publish** tab and paste the live link. From the next scan on, it appears under **Live pages**." },
        { t: "p", text: "Pages that are written but not live yet are listed under **Ready to publish**." },
      ],
    },
    {
      id: "what-it-records",
      title: "What it records",
      blocks: [
        {
          t: "list",
          items: [
            "**Before**: the last three answers to the question before you published, and how many named you.",
            "**After**: every answer to the question since, and how many named you.",
            "**Cited**: how often ChatGPT listed the new page itself (or your site) as a source.",
          ],
        },
        { t: "p", text: "A page is **Working** when ChatGPT names you more often than before, or cites the page. **Waiting for next scan** means no answer has come in since you published." },
      ],
    },
    {
      id: "cause-and-effect",
      title: "Change is not proof of cause",
      blocks: [
        { t: "p", text: "We record what changed. We don't claim the page caused it: other sites, other brands and the AI itself change too. AI often needs a few weeks to find and trust a new page." },
      ],
    },
    {
      id: "per-brand",
      title: "Results per brand",
      blocks: [
        { t: "p", text: "This page shows the brand picked in the sidebar. Open [Brands](/docs/brands) to find results for a different website." },
      ],
    },
  ],
  seeAlso: ["tracking", "method"],
};
