import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "method",
  group: "reference",
  title: "How answers are made",
  lead: "Exactly how Prominelle produces and reads AI answers, and what that means for how you use the numbers.",
  icon: "method",
  updated: "2026-11-05",
  achieve: [
    "Know where every answer comes from.",
    "Know how mentions, positions and scores are worked out.",
    "Know the limits before you act on a number.",
  ],
  sections: [
    {
      id: "where-answers-come-from",
      title: "Where answers come from",
      blocks: [
        { t: "p", text: "Every answer comes from the real ChatGPT, Google AI Mode and Gemini apps, collected live at the time of the scan. We ask logged out, as a new visitor with no history, so you see what a new buyer can see." },
        {
          t: "callout",
          tone: "note",
          title: "Three AIs",
          text: "We track ChatGPT, Google AI Mode and Gemini. Perplexity, Claude and Copilot are not tracked yet. A signed-in user with memory or past chats can see a different list.",
        },
      ],
    },
    {
      id: "one-question-step-by-step",
      title: "One question, step by step",
      blocks: [
        {
          t: "steps",
          items: [
            { title: "Ask", body: "We send the question to each real AI app, from your chosen country." },
            { title: "Collect", body: "We save the AI's answer as it came back, with its layout and source links." },
            { title: "Read", body: "We find each tracked brand's name in the answer, and its place when the answer lists brands. We record the pages the answer cited." },
            { title: "Classify sources", body: "Each cited site is sorted into a kind (review site, community, list, reference, other, yours or a rival's) and checked for your brand name." },
          ],
        },
        { t: "p", text: "A scan does this once for each of your questions, plus the one about your brand. If an AI doesn't answer a question in time, that question is left out of the scan, never guessed." },
      ],
    },
    {
      id: "how-numbers-are-worked-out",
      title: "How the numbers are worked out",
      blocks: [
        {
          t: "list",
          items: [
            "**Visibility rate**: answers that named you, divided by all answers in the range.",
            "**Share of voice**: your mentions, divided by all brand mentions in those answers.",
            "**Average position**: your mean place in the answers that ranked you.",
            "**Visibility score** (one scan, 0–100): points per buying question, then scaled so small gains near zero still show.",
          ],
        },
        {
          t: "table",
          head: ["Your place in an answer", "Points for the visibility score"],
          rows: [
            ["Named in places 1–3", "10"],
            ["Named in places 4–10", "6"],
            ["Named at place 11 or lower", "3"],
            ["Named, but not in a ranked list", "2"],
            ["Not named", "0"],
          ],
        },
        { t: "p", text: "The question about your brand by name is left out of the visibility score, because it is easy to win." },
      ],
    },
    {
      id: "market",
      title: "Country and language",
      blocks: [
        { t: "p", text: "Your market changes two things: the AI apps are asked from your chosen country, and your questions are written in your language. With **Global**, no country is set." },
      ],
    },
    {
      id: "limits",
      title: "Limits to keep in mind",
      blocks: [
        {
          t: "list",
          items: [
            "**Answers vary.** The same question can name different brands on different runs. We don't show a precise “AI rank”; read rates and trends.",
            "**Name matching is text matching.** An unusual spelling of a brand can be missed, and two similar names can be confused.",
            "**Fan-outs are predicted.** The searches on [AI searches](/docs/fan-outs) come from our own AI model, not from the AI apps. It helps with jobs like this, but never writes an answer we score.",
            "**A mention is not a visit.** We measure mentions and citations, not clicks, traffic or leads.",
            "**No proven levers.** Studies have not shown that llms.txt or structured data alone get a brand named more often.",
            "**Change is not cause.** [Results](/docs/fix-results) records what changed, not why.",
          ],
        },
      ],
    },
  ],
  seeAlso: ["core-concepts", "glossary", "faq"],
};
