import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "fix-results",
  group: "improve",
  title: "Results",
  lead: "Results shows, for every page you publish, whether ChatGPT now names you for the question the page was written to win, without claiming what caused the change.",
  icon: "check",
  updated: "2026-10-15",
  appPath: "/app/record",
  achieve: [
    "Start the before-and-after for a page you wrote in Content.",
    "Read the before and after numbers.",
    "Know when a page is working.",
  ],
  sections: [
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
        { t: "p", text: "This page shows the brand picked in the sidebar. On [Brands](/docs/brands), each brand also has its own results page, to share with a client." },
      ],
    },
  ],
  seeAlso: ["tracking", "method"],
};
