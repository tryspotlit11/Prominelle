import type { Guide } from "@/lib/docs/types";

export const guide: Guide = {
  slug: "mentions-vs-citations",
  title: "Mentions, citations, visits, leads: what an AI visibility report actually measures",
  excerpt:
    "Being named in an AI answer, being linked as a source, getting a visit and getting a lead are four different things. Here is how to tell them apart and read a report honestly.",
  category: "Explainer",
  cover: "rank",
  published: "2026-10-01",
  updated: "2026-12-14",
  author: { name: "Prominelle team", role: "Research & product" },
  basis:
    "Based on how Prominelle's scan records answers (the real ChatGPT app, one live answer per question) and on the repeat-run data on our [research page](/research), which comes from self-selected scans in our earlier search-and-answer pipeline and has the limits listed there. We use no outside statistics in this article.",
  sections: [
    {
      id: "four-different-things",
      title: "Four different things",
      blocks: [
        {
          t: "p",
          text: "A mention, a citation, a visit and a lead measure different things. Track each one so you can see what happened at every stage.",
        },
        {
          t: "table",
          head: ["Event", "What it means", "Where you see it", "Does Prominelle measure it?"],
          rows: [
            ["**Mention**", "The answer names your brand", "In the answer text", "Yes, in real ChatGPT answers"],
            ["**Citation**", "The answer links to one of your pages as a source", "In the source list", "Yes, in real ChatGPT answers"],
            ["**Visit**", "Someone clicks through to your site", "Your web analytics", "No"],
            ["**Lead**", "A visitor signs up, books a call or buys", "Your CRM or analytics", "No"],
          ],
        },
        {
          t: "p",
          text: "The first two happen inside the answer. The last two happen on your site. An AI visibility tool can observe the first two. Only your own analytics can show the last two.",
        },
      ],
    },
    {
      id: "mentions",
      title: "Mentions: being named",
      blocks: [
        {
          t: "p",
          text: "A mention means the answer says your brand name. If someone asks “best email tool for a small online shop?” and the answer lists Mailchimp, Klaviyo and **Acme Email**, that's a mention for Acme Email.",
        },
        {
          t: "p",
          text: "Two details make mentions more useful:",
        },
        {
          t: "list",
          items: [
            "**Context.** Note where and how the brand is described. The order can vary across runs.",
            "**Branded vs unbranded questions.** If the question already contains your name (“Is Acme Email any good?”), you'll almost always be mentioned. That says nothing about discovery. Prominelle leaves the branded question out of the visibility score for this reason.",
          ],
        },
        {
          t: "callout",
          tone: "tip",
          text: "When you report mentions to a client, show the exact question. “Named for ‘best email tool for a small shop’” is a finding. “Named by AI” is not.",
        },
      ],
    },
    {
      id: "citations",
      title: "Citations: being the source",
      blocks: [
        { t: "image", src: "/images/blog/sources.webp", w: 1600, h: 1168, alt: "Prominelle's historical scan showing cited websites and their categories", caption: "An earlier Prominelle scan showing cited sites. Results depend on the questions and date of the scan." },
        {
          t: "p",
          text: "A citation means one of your pages is in the list of sources the answer was built from. It's a different thing from a mention, and the two don't always come together:",
        },
        {
          t: "table",
          head: ["Case", "Example", "What it tells you"],
          rows: [
            ["Mentioned, not cited", "Acme Email is named, but the source is a roundup on a tech blog", "Third-party pages are carrying you. Protect those listings."],
            ["Cited, not mentioned", "Acme Email's blog post is a source, but the answer recommends other brands", "Your content is useful, but it isn't pointing buyers to you."],
            ["Both", "Named, and your pricing page is a source", "Strong, usually for questions close to your brand"],
            ["Neither", "Not named, not a source", "Find which pages were used and whether you can get on them"],
          ],
        },
        {
          t: "p",
          text: "For unbranded questions, answers may cite review sites, roundups, directories, forums or a brand's own pages. Check the actual links for your questions.",
        },
        {
          t: "figure",
          fragment: "answer",
          caption: "Sample illustration for the fictional brand Acme Email: one answer with the brands it names and the pages it cites. Not real data.",
        },
      ],
    },
    {
      id: "one-answer-is-not-a-score",
      title: "Why one answer is not a score",
      blocks: [
        {
          t: "p",
          text: "Ask the same question twice and you may get different answers. One answer is a single observation. Repeat the same questions to understand variation.",
        },
        {
          t: "p",
          text: "We checked this in our earlier search-and-answer pipeline, before Prominelle moved to real ChatGPT answers. On our [research page](/research) we asked the same buyer questions several times and recorded whether each brand was named and in what position. When we wrote this guide, a brand's **position** moved between runs more often than **whether it was named at all**. The page shows the numbers and their limits: the scans are self-selected, the repeat counts are small, and it measures that pipeline, not ChatGPT or every AI tool.",
        },
        {
          t: "list",
          items: [
            "**Report a rate, not a yes or no.** “Named in 2 of 3 runs” says more than “named”.",
            "**Don't sell an exact rank.** “#2 in AI” can be #4 on the next run. Talk about ranges and trends.",
            "**Confirm a change before you report it.** A move seen once may be noise. Re-run the same questions first.",
          ],
        },
      ],
    },
    {
      id: "how-to-read-results-honestly",
      title: "How to read results honestly",
      blocks: [
        {
          t: "steps",
          items: [
            {
              title: "Start with the question",
              body: "Every number should sit next to the exact question that produced it. Change the wording and you've changed the test, so keep the question set frozen between checks.",
            },
            {
              title: "Separate mentions from citations",
              body: "Ask two questions: were we named, and were our pages used? They point to different work.",
            },
            {
              title: "Look at rates over several runs",
              body: "Use the share of runs that named you, and how that share moves over weeks, not one answer on one day.",
            },
            {
              title: "Check the sources",
              body: "Inspect cited pages for useful context and check whether they include your brand. A citation alone does not prove why a brand was selected.",
            },
            {
              title: "Connect to visits and leads in your own analytics",
              body: "A visibility report can't tell you about traffic or revenue. Look at referral traffic from AI tools in your analytics and at how leads say they found you. Report those numbers as their own line, not as part of the visibility score.",
            },
          ],
        },
        {
          t: "callout",
          tone: "warn",
          title: "Know what the tool actually ran",
          text: "Prominelle asks the real ChatGPT, Google AI Mode and Gemini apps as a new visitor and records those answers. It does not track Perplexity or Claude yet. Treat its results as what a new visitor sees, not a copy of what one person saw: a signed-in user with memory or past chats can get a different list.",
        },
      ],
    },
    {
      id: "questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            {
              q: "Which matters more, a mention or a citation?",
              a: "For being recommended, the mention, because that's what the buyer reads. A citation helps when the buyer clicks the source. Track both, and don't add them into one number.",
            },
            {
              q: "Can an AI visibility tool tell me how many customers AI sent me?",
              a: "No. It can show what answers say. Visits and leads live in your analytics and CRM. Be wary of any report that turns mentions into revenue without that data.",
            },
            {
              q: "How many runs are enough?",
              a: "There is no magic number. More runs give a steadier rate. At minimum, ask each question a few times, and re-check the same questions over weeks before calling something a trend.",
            },
          ],
        },
        {
          t: "p",
          text: "See your own mentions and citations side by side: [Check your ChatGPT visibility free](/tools/chatgpt-visibility-checker), then read [how the Sources page works](/docs/sources).",
        },
      ],
    },
  ],
  related: ["how-ai-picks-brands", "get-on-the-pages-ai-cites"],
};
