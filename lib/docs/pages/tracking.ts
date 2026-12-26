import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "tracking",
  group: "manage",
  title: "Tracking and scan history",
  lead: "Tracking re-scans a brand with the same questions, every week on Pro and every day on Growth, and Scan history shows how its score moved.",
  icon: "changelog",
  updated: "2026-11-05",
  appPath: "/app/schedule",
  achieve: [
    "Turn re-scans on or off for a brand.",
    "Read the scan history and the score over time.",
    "Know what counts toward your monthly scans.",
  ],
  sections: [
    {
      id: "how-tracking-works",
      title: "How tracking works",
      blocks: [
        { t: "p", text: "A tracked brand is re-scanned about 7 days after its last re-scan on Pro, and every day on Growth, with the same buying questions and market. That keeps scans comparable, so a change in the numbers is a change in the answers." },
        {
          t: "list",
          items: [
            "On a paid plan, the first brand you scan is tracked automatically.",
            "A free account gets its first scan and no re-scans.",
            "Re-scans run in a queue, so one can land a day or so late.",
            "When a re-scan finishes and there is an earlier scan to compare with, we can email you a short summary of what changed.",
          ],
        },
      ],
    },
    {
      id: "turn-it-on",
      title: "Turn tracking on or off",
      time: "under 1 minute",
      blocks: [
        {
          t: "steps",
          items: [
            { title: "Open Tracking", body: "Go to [Tracking](/app/schedule) at the foot of the sidebar." },
            { title: "Flip the switch", body: "In **Your brands**, use the **Weekly re-scan** switch on the brand's row." },
            { title: "Check the dates", body: "**Last re-scan** and **Next re-scan** show when it ran and when it's due." },
          ],
        },
        { t: "p", text: "You can also follow **turn on weekly checks** in the freshness pill on any Visibility page." },
        {
          t: "kv",
          rows: [
            ["Last result", "**Re-scanned**, **Re-scanned · emailed**, **Failed**, **Skipped** or **Not run yet**."],
            ["Fair use", "Each re-scan counts as one of your monthly scans. Your limit is on [Plan](/app/settings/plan)."],
            ["Several brands", "Growth tracks up to 3 brands. Brands are re-scanned in turn, so one can run a little later."],
          ],
        },
      ],
    },
    {
      id: "scan-history",
      title: "Scan history",
      blocks: [
        { t: "p", text: "[Scan history](/app/settings/history), under **Settings**, lists every saved scan of the brand, newest first, with **Visibility score**, **Change**, **Rank** and **Named in**. **Open report** opens that scan's full report." },
        {
          t: "kv",
          rows: [
            ["Visibility score", "A 0–100 summary of one scan, with the buying-question and broad parts shown under it."],
            ["Change since the previous scan", "Shows after a second scan of the brand."],
            ["Rank among brands", "By how many answers named each brand."],
            ["Answers that name you", "A mention, not a link or a visit."],
          ],
        },
        { t: "p", text: "With two or more scans, **Score over time** draws the score for each scan, oldest on the left." },
        { t: "figure", fragment: "trend", caption: "Sample only: a visibility trend for the fictional brand Acme Email over several scans." },
      ],
    },
    {
      id: "score-vs-rate",
      title: "Visibility score vs visibility rate",
      blocks: [
        { t: "p", text: "Overview shows the **Visibility rate**: the share of answers that named you. Scan history shows the **Visibility score**: a 0–100 summary of one scan that also gives more weight to being named near the top. They usually move together, but they are not the same number." },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Can I re-scan right now?", a: "Yes. Press **Run a new scan** at the top of any Visibility page and enter the same website. It asks the same locked questions and counts as one scan." },
            { q: "Does a re-scan tell me why something changed?", a: "No. It measures the same questions again. For the before-and-after of each page you publish, see [Results](/docs/fix-results)." },
            { q: "Can I re-scan daily?", a: "Yes, on Growth. Pro re-scans every week." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["overview", "fix-results", "account"],
};
