import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "brands",
  group: "manage",
  title: "Brands, agencies and clients",
  lead: "Track more than one brand, switch between them, and see which one needs attention first.",
  icon: "agency",
  updated: "2026-10-01",
  appPath: "/app/clients",
  achieve: [
    "Add a brand, including a client's brand.",
    "Switch the brand every page shows.",
    "Use the Brands page to decide where to look first.",
  ],
  sections: [
    {
      id: "add-a-brand",
      title: "Add a brand",
      time: "about 5 minutes",
      blocks: [
        { t: "p", text: "Every brand starts with a scan. Press **Add a brand** on [Brands](/app/clients), or go to [/scan](/scan), and enter its website. Each new website you scan becomes a brand in your account." },
        { t: "p", text: "For an agency or consultant, pick **A client** under **Who is this for?** on the brand step. The setup then talks about “your client's brand”. Everything else works the same." },
      ],
    },
    {
      id: "switch-brands",
      title: "Switch the brand you're looking at",
      blocks: [
        { t: "p", text: "Every page in the app shows one brand at a time. Pick it in the brand switcher at the top of the sidebar. **Manage brands** in the switcher opens the Brands page." },
        { t: "p", text: "With no brand picked, the app shows the brand you scanned most recently. After a new scan, it switches to that brand." },
      ],
    },
    {
      id: "the-brands-page",
      title: "The Brands page",
      blocks: [
        { t: "p", text: "Brands lists every brand you track, with the ones that need attention first: lost sources, then out-of-date scans, then open fixes." },
        {
          t: "kv",
          rows: [
            ["Status", "**Steady**, **Needs a look**, **Never scanned**, or how many sources were lost. **Needs a look** means the scan is out of date, the score dropped, or fixes are waiting."],
            ["Columns", "Visibility score and change, rank, open fixes, last scan and the **Weekly re-scan** setting."],
            ["Sort", "**Needs attention first**, **Highest visibility score**, **Biggest score change**, **Most open fixes** or **Most recently scanned**."],
            ["Per-brand links", "Open the latest report, or the brand's own results page from [Fix results](/docs/fix-results)."],
          ],
        },
      ],
    },
    {
      id: "for-agencies",
      title: "For agencies",
      blocks: [
        {
          t: "cards",
          items: [
            { title: "One account, many clients", text: "Scan each client's site once. Switch between them in the sidebar.", icon: "agency", outcome: "Each client's numbers stay separate." },
            { title: "Export for a client", text: "Export prompts and sources to CSV from **Prompts** and **Sources** for your own client report.", icon: "report", outcome: "Data you can put in your own deck." },
          ],
        },
        { t: "callout", tone: "warn", title: "Not available yet", text: "Team seats, client logins, client report links and reports in your own branding aren't available yet. Removing a brand from the list isn't in the app yet either." },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "How many brands can I track?", a: "The brand limit is set high while Spotlit is free. Your usage shows under **Plan usage** on [Account](/docs/account). Every scan still counts toward the 20 scans a month." },
            { q: "Can I scan a competitor's site?", a: "Yes, any public website. It becomes a brand in your account and counts as one scan." },
            { q: "Why does a page show a different brand than I expected?", a: "Check the brand switcher in the sidebar. Every page follows it." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["tracking", "account", "quick-start"],
};
