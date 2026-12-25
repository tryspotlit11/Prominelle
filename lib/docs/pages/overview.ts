import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "overview",
  group: "visibility",
  title: "Overview",
  lead: "Overview tells you where your brand stands in AI answers and the one fix to do next.",
  icon: "radar",
  updated: "2026-11-05",
  appPath: "/app",
  achieve: [
    "Read the verdict and the four headline numbers.",
    "Use the date range and question type filters.",
    "Know where to go for detail.",
  ],
  sections: [
    {
      id: "the-verdict",
      title: "The verdict",
      blocks: [
        { t: "p", text: "The first line answers “does AI recommend me?” in one sentence, with a badge showing your place among brands, for example **#3 of 8**. If no answer named you yet, it says so and points to your next fix." },
      ],
    },
    {
      id: "headline-numbers",
      title: "The four headline numbers",
      blocks: [
        { t: "p", text: "Each tile compares the latest scan with the one before and shows a small trend line from every scan." },
        {
          t: "table",
          head: ["Tile", "What it means"],
          rows: [
            ["**Visibility rate**", "Of every answer in this report, the share that named you. The main number to move."],
            ["**Answers naming you**", "The same, as a count: for example 6 of 16 answers."],
            ["**Share of voice**", "Of every brand mention in these answers, the share that was you."],
            ["**Average position**", "Your usual place when an answer lists brands. #1 is named first. Lower is better."],
          ],
        },
        { t: "callout", tone: "note", text: "Your visibility rate includes the one question about your brand by name, which is easier to win. For the harder test, see **Buying questions naming you** on [Prompts](/docs/prompts)." },
      ],
    },
    {
      id: "rest-of-the-page",
      title: "The rest of the page",
      blocks: [
        {
          t: "list",
          items: [
            "**Visibility over time**: each brand's visibility rate, scan by scan. Click a name in the legend to hide it.",
            "**Your next page**: the tracked question where a page on your site would help most. **Write this page** opens it in [Content](/app/content).",
            "**Brand ranking**: switch between **Visibility**, **Share of voice** and **Position**. Brands marked **Found in answers** aren't in your competitor list, but the answers ranked them at least twice.",
            "**AI Radar**: each brand is a dot. Closer to the centre means named more often. A bigger dot means a bigger share of voice.",
            "**Visibility by question type**: which kinds of question you and your two closest rivals own.",
            "**Latest answers**: open one to read it in full, with brands marked and pages listed.",
            "**Where AI gets its answers**: the most-cited sites, by type. **All sources** opens [Sources](/docs/sources).",
          ],
        },
        { t: "figure", fragment: "trend", caption: "Sample only: visibility over time for the fictional brand Acme Email against the category leader." },
      ],
    },
    {
      id: "filters-and-controls",
      title: "Filters and controls",
      blocks: [
        { t: "p", text: "The bar under the brand name works the same on every Visibility page." },
        {
          t: "kv",
          rows: [
            ["Date range", "**Latest scan**, **Last 7 days**, **Last 30 days**, **Last 90 days** or **All time**. With none chosen, we pick the shortest range that holds two scans, so a trend can show."],
            ["Question type", "Narrow to one kind of question, such as **Discovery** or **Comparison**."],
            ["Freshness", "“Checked 2 days ago · next check …”, or a link to **turn on weekly checks**."],
            ["Engine label", "The AI in view, such as **ChatGPT · real answers**. Hover the info icon for what that means."],
            ["Run a new scan", "Starts the scan flow at [/scan](/scan)."],
          ],
        },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Why does Overview say “Run your first scan”?", a: "There is no scan for this brand yet. Run one from [/scan](/scan); the page fills in when it finishes." },
            { q: "Why is my number different from last week?", a: "AI answers vary between runs, and the web changes. Read the trend across several scans rather than one move. See [How answers are made](/docs/method)." },
            { q: "Which brand am I looking at?", a: "The one picked in the brand switcher in the sidebar. With nothing picked, it is the brand you scanned most recently." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["prompts", "competitors", "tracking"],
};
