import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "fix-results",
  group: "improve",
  title: "Fix results",
  lead: "Fix results keeps a before-and-after record for every fix you mark done, without claiming what caused the change.",
  icon: "check",
  updated: "2026-10-01",
  appPath: "/app/record",
  achieve: [
    "Read the before-and-after record of a fix.",
    "Time your “Mark done” so the comparison is fair.",
    "Tell a real change from normal variation.",
  ],
  sections: [
    {
      id: "what-it-records",
      title: "What it records",
      blocks: [
        { t: "p", text: "When you press **Mark done** on a recommendation, we save two scans side by side. **Before** is the scan the fix came from. **After** is the newest scan of that site at the moment you mark it done." },
        { t: "p", text: "Each card under **Finished fixes** shows the fix, its type, the date, and **Score** before and after. Press **Details** for more." },
        { t: "figure", fragment: "prove", caption: "Sample only: a before-and-after record for one fix by the fictional brand Acme Email." },
      ],
    },
    {
      id: "make-it-fair",
      title: "Make the comparison fair",
      blocks: [
        { t: "callout", tone: "tip", title: "Mark done after a new scan", text: "If you mark a fix done right away, the newest scan may still be the one from before your change, so nothing can show yet. Make the change, wait for a new scan (run one, or let [Tracking](/docs/tracking) re-scan), then mark it done." },
        { t: "p", text: "AI also needs time to pick up changes on other sites. A review or a listing can take weeks to show up in answers." },
      ],
    },
    {
      id: "details",
      title: "What's in Details",
      blocks: [
        {
          t: "list",
          items: [
            "**Before and after**: the date, visibility score and rank of each scan.",
            "**What else changed between these scans**: how many sources were new, cited more, cited less, lost or unchanged. It also says when both scans used the same buying questions.",
            "**Run-to-run spread**: for questions asked several times, how often you were named in each scan, marked **Within the variation we measured** or **Outside the variation we measured on this question**.",
          ],
        },
      ],
    },
    {
      id: "cause-and-effect",
      title: "Change is not proof of cause",
      blocks: [
        { t: "p", text: "We record what changed. We don't claim your fix caused it. Other sites, other brands and the AI itself change too. A move **Outside the variation we measured** is a stronger signal, but still not proof." },
      ],
    },
    {
      id: "per-brand",
      title: "Results per brand",
      blocks: [
        { t: "p", text: "This page shows the brand picked in the sidebar. On [Brands](/docs/brands), each brand also has its own results page, titled **Results for** and the brand name." },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Why does my fix show no change?", a: "Often the after scan ran before the change was live, or before AI picked it up. Check the dates in **Details**." },
            { q: "Why is the score the visibility score, not the visibility rate?", a: "Each record compares two single scans, so it uses each scan's 0–100 visibility score. See the [Glossary](/docs/glossary)." },
            { q: "Does it work for fixes I made outside Spotlit?", a: "Only fixes from [Recommendations](/docs/recommendations) get a record. For anything else, compare scans on [Scan history](/docs/tracking)." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["recommendations", "tracking", "method"],
};
