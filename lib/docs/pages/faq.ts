import { FACTS } from "@/lib/site-data";
import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "faq",
  group: "reference",
  title: "FAQ",
  lead: "Short answers to the questions people ask most about Prominelle.",
  icon: "guide",
  updated: "2026-12-14",
  achieve: [
    "Get quick answers about data, results and cost.",
    "Find the right page for more detail.",
  ],
  sections: [
    {
      id: "the-data",
      title: "The data",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Is this what ChatGPT says about my brand?", a: "Yes. Every answer comes from the real app, asked as a new visitor with no history. We track ChatGPT, Google AI Mode and Gemini; pick one in the AI menu on your report. See [How answers are made](/docs/method)." },
            { q: "Why does my own AI chat show something different?", a: "We ask as a new visitor. Your own account can use memory and past chats, and answers change from run to run. Read the trend over several scans, not one answer." },
            { q: "What is my exact AI rank?", a: "There isn't a stable one. Places move between runs, so we show rates and average positions across many answers instead." },
            { q: "Are the fan-out searches real?", a: "They are predicted by our own AI model and marked **Predicted**. ChatGPT doesn't always search or report its searches, so we don't rely on them here." },
          ],
        },
      ],
    },
    {
      id: "results",
      title: "Results",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Why did my numbers change when I did nothing?", a: "Answers vary, other sites change, and rivals act too. Look at the trend over several scans." },
            { q: "Does being named mean I'll get traffic?", a: "Not necessarily. A mention, a citation, a visit and a lead are different things. Prominelle measures mentions and citations only." },
            { q: "Will llms.txt or schema get me into AI answers?", a: "Studies haven't shown that either one, on its own, gets a brand named more often. Getting onto the sites AI already cites is usually stronger. See [Sources](/docs/sources)." },
            { q: "Can Prominelle prove my page worked?", a: "It records, for every page you publish, how often AI named you before and after. It doesn't claim what caused it. See [Results](/docs/fix-results)." },
          ],
        },
      ],
    },
    {
      id: "setup-and-use",
      title: "Setup and use",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "Can I change my questions after the first scan?", a: "Not yet. Questions and market lock after a site's first scan so later scans compare fairly." },
            { q: "Can I track more than one website?", a: "Pro covers up to five brands. Each has separate questions and reports. See [Manage your tracked brands](/docs/brands)." },
            { q: "How often is my brand re-checked?", a: "About once a week when tracking is on. See [Tracking](/docs/tracking)." },
            { q: "Can I use any tools without an account?", a: "Yes. The [free tools](/tools) run without sign-up." },
          ],
        },
      ],
    },
    {
      id: "cost-and-account",
      title: "Cost and account",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "What does it cost?", a: `${FACTS.priceDetail}. ${FACTS.price}. See [Pricing](/pricing).` },
            { q: "What happens to my data if I delete my account?", a: "Your sign-in is removed. Saved scans stay in our database but are no longer linked to any account. See the [Privacy policy](/privacy)." },
            { q: "How do I get help?", a: "Use the [contact page](/contact)." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["method", "glossary", "quick-start"],
};
