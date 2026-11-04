import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "core-concepts",
  group: "start",
  title: "Core concepts",
  lead: "The few ideas behind every number in Spotlit, in plain words.",
  icon: "method",
  updated: "2026-11-05",
  achieve: [
    "Understand what a scan actually does.",
    "Tell a mention, a citation, a visit and a lead apart.",
    "Know why results move a little from run to run.",
  ],
  sections: [
    {
      id: "how-a-scan-works",
      title: "How a scan works",
      blocks: [
        { t: "p", text: "A scan asks ChatGPT the questions your buyers ask, then reads every answer. For each question, Spotlit asks the real ChatGPT app as a new visitor, and we check which brands the answer names and which pages it used." },
        {
          t: "steps",
          items: [
            { title: "Question", body: "A buying question such as “best email tool for small shops”." },
            { title: "Ask ChatGPT", body: "We send that question to the real ChatGPT app, from your chosen country." },
            { title: "Answer", body: "ChatGPT answers, and we save the answer as it came back." },
            { title: "Reading", body: "We note which brands it named, in what order, and which pages it cited." },
          ],
        },
      ],
    },
    {
      id: "building-blocks",
      title: "The building blocks",
      blocks: [
        {
          t: "cards",
          items: [
            { title: "Prompt", text: "A buyer question we ask AI. Each brand has up to 25, plus one about the brand itself.", outcome: "The same questions every scan, so results compare." },
            { title: "Answer", text: "What ChatGPT answered for one prompt in one scan. You can open and read every one.", outcome: "You see what a buyer would read." },
            { title: "Mention", text: "The answer names your brand somewhere in its text.", outcome: "Counts toward your visibility rate." },
            { title: "Position", text: "Your place when the answer lists brands. #1 means named first.", outcome: "Lower is better." },
            { title: "Source", text: "A web page the answer was built from (also called a citation).", outcome: "Shows which sites shape the answer." },
            { title: "Gap", text: "A cited site that isn't yours or a rival's and doesn't mention you yet.", outcome: "A place worth getting listed." },
          ],
        },
      ],
    },
    {
      id: "four-different-things",
      title: "Mention, citation, visit and lead are different",
      blocks: [
        { t: "p", text: "Being named in an AI answer is not the same as being linked, and neither is a visit or a sale. Spotlit measures the first two only." },
        {
          t: "table",
          head: ["Term", "What it means", "Does Spotlit measure it?"],
          rows: [
            ["Mention", "The answer names your brand.", "Yes"],
            ["Citation", "The answer used a page as a source.", "Yes"],
            ["Visit", "Someone clicked through to your site.", "No"],
            ["Lead", "That visitor became a prospect or customer.", "No"],
          ],
        },
      ],
    },
    {
      id: "answers-vary",
      title: "Answers vary from run to run",
      blocks: [
        { t: "p", text: "Ask AI the same question twice and you can get different brands in a different order. So we don't show one precise “AI rank”. We show rates over many answers, and weekly scans ask the same questions again so you can see the trend." },
        { t: "callout", tone: "tip", text: "Compare scans over weeks rather than reacting to one number. Small moves are often normal variation." },
      ],
    },
    {
      id: "one-brand-at-a-time",
      title: "One brand at a time",
      blocks: [
        { t: "p", text: "Every page in the app shows one brand, picked in the brand switcher in the sidebar. Mixing brands would turn numbers into noise. Agencies can track many brands and switch between them. See [Brands, agencies and clients](/docs/brands)." },
      ],
    },
  ],
  seeAlso: ["quick-start", "method", "glossary"],
};
