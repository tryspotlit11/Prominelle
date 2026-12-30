import type { Guide } from "@/lib/docs/types";
import { shot, shotFile } from "./shots";
import { AUTHOR, CHECKED, orderNote, tool, toolSources } from "./tools";

export const guide: Guide = {
  slug: "ai-visibility-tools-that-give-fixes",
  title: "7 AI visibility tools that tell you what to fix, not only where you rank",
  seoTitle: "7 AI visibility tools that give fixes, not just tracking",
  description: "Most AI visibility tools stop at a chart. We compared what 7 of them hand you next: advice, a task, a draft or a check that it worked. With real screenshots.",
  excerpt: "Every tool now says “actionable”. We looked at what the action really is. Four levels, seven tools, and a screenshot of each fix list so you can judge for yourself.",
  category: "Buyer's guide",
  cover: "fix",
  published: "2026-12-30",
  author: AUTHOR,
  basis: `We compared what each company shows and describes on its own pages on ${CHECKED}. We did not score how good the advice is, because that needs months inside each product. We make Prominelle, and this is the thing we care about most, so read our view with that in mind.`,
  verdict: [
    { label: "For a department", text: "**AthenaHQ**, $295. Impact, effort and steps on every card." },
    { label: "For a content team", text: "**Searchable**, $125. An agent that writes and scores pages." },
    { label: "For one person", text: "**Prominelle** (ours), $29. A ranked list, a draft for each item, and the same questions asked again afterwards." },
    { label: "For data people", text: "**Peec AI**, $95. Actions grouped by the type of source." },
    { label: "How to test any of them", text: "Ask: **what is the first thing I should do on Monday?** If you still have to think, it is a tracker." },
  ],
  sections: [
    {
      id: "levels",
      title: "The four levels of “actionable”",
      blocks: [
        { t: "p", text: "The word is on every homepage. It covers very different things:" },
        { t: "table", head: ["Level", "What you get", "What is left for you"], rows: [
          ["1. Signal", "“You are missing from these 12 answers”", "Find out why, choose a fix, do it, check it"],
          ["2. Advice", "“Publish a comparison page”", "Decide which first, write it, check it"],
          ["3. Draft", "The page or the email, ready to edit", "Edit, publish, check it"],
          ["4. Proof", "The same questions, asked again after the fix", "Pick the next one"],
        ] },
        { t: "p", text: "Level 1 is fine if you have a specialist. If you do not, look for level 3 or 4. The gap between “we should be on that list” and a sent email is where most plans die." },
      ],
    },
    {
      id: "table",
      title: "What each tool hands you",
      blocks: [
        { t: "table", head: ["Tool", "Starts at", "In what order", "Draft", "After the fix"], rows: [
          ["[AthenaHQ](#tool-athenahq)", "$295", "By impact and effort", "Yes", "Measures after publishing"],
          ["[Searchable](#tool-searchable)", "$125", "You ask the agent", "Yes", "Trend"],
          ["[Prominelle](#tool-prominelle)", "$29", "By expected impact", "Yes", "Same questions, before and after"],
          ["[Peec AI](#tool-peec-ai)", "$95", "By opportunity", "Through MCP and your own AI", "Trend"],
          ["[HubSpot AEO](#tool-hubspot-aeo)", "$50", "By priority", "In Marketing Hub", "Trend"],
          ["[ZipTie](#tool-ziptie)", "From about $26", "By severity", "Add-on", "Flags if a change is real"],
          ["[OtterlyAI](#tool-otterlyai)", "$29", "Recommendation list, 3 a week on Lite", "Not on Lite", "Trend"],
        ] },
        { t: "p", text: "“Trend” means the chart keeps moving and you judge the result yourself." },
      ],
    },
    {
      id: "tools",
      title: "The seven tools and their fix lists",
      blocks: [
        orderNote("By how much of the job the tool's own pages say it does: advice, draft, then a check afterwards."),
        tool("athenahq", {
          bestFor: "a department with content, SEO and PR people",
          body: [
            "The cards here are the most complete of all: impact, effort, the reasoning and a list of steps. On-page and off-page work are both covered, and jobs move between roles. For one person it is a lot of structure.",
          ],
          pros: ["Impact and effort on each card", "Covers PR as well as content", "Free plan to look around"],
          cons: ["$295 after the free credits", "Built for several roles"],
          image: shotFile("athenahq-actions", "AthenaHQ recommendation card with impact, effort, reasoning and suggested actions", "An AthenaHQ card. December 30, 2026."),
        }),
        tool("searchable", {
          bestFor: "teams that publish every week",
          body: [
            "You tell the agent what you want, it plans and does it: an article, a rewrite, a report. The content tool gives a score from 0 to 100 and can send drafts to WordPress or Webflow. Most of its fixes are content fixes.",
          ],
          pros: ["20 articles and 200 audits on Pro", "Agent works with your data", "Drafts go to your CMS"],
          cons: ["You must know what to ask", "$125, and more engines cost extra"],
        }),
        tool("prominelle", {
          bestFor: "people who want the next step, not another report",
          body: [
            "The list mixes all kinds of work: a page to write, a list to get on, a profile to claim, a wrong fact, a blocked crawler. Each item shows why it is there, down to the saved answer. The top one is what we would do first.",
            "Mark it done and Prominelle checks that it is live. Then it asks the same questions again. Sometimes the result is “no change”. You see that too.",
          ],
          pros: ["Drafts included from $29", "Covers outreach and facts, not only content", "Before-and-after on every fix"],
          cons: ["You publish the draft yourself", "Three AI apps", "No assignees or team workflow"],
        }),
        tool("peec", {
          bestFor: "marketers who turn data into plans",
          body: [
            "Peec's Actions view groups opportunities by where they live: your own pages, editorial sites, communities. It is well thought out, and it links to the sources behind each idea. With MCP on every plan, you can have your own AI assistant write from that data.",
          ],
          pros: ["Strong evidence behind each action", "MCP on every plan", "Unlimited users"],
          cons: ["You need your own writer or AI assistant", "$95 to start"],
          image: shotFile("peec-actions", "Peec AI Actions page with opportunities to publish and get mentioned", "Peec AI's Actions view. From its product page, December 30, 2026."),
        }),
        tool("hubspot", {
          bestFor: "HubSpot users who want a simple nudge",
          body: [
            "Each recommendation says what to create and why: a page, a technical fix, a video, or a site to contact. The next step happens in HubSpot's content tools, if your plan has them.",
          ],
          pros: ["Clear, short advice", "Knows which content type AI cites", "Six engines"],
          cons: ["Writing tools sit in bigger plans", "Three of the six engines are in public beta"],
          image: shotFile("hubspot-recommendations", "HubSpot AEO recommendations beside a table of cited content types", "HubSpot AEO's recommendations, as drawn on its product page. December 30, 2026."),
        }),
        tool("ziptie", {
          bestFor: "people who want alerts they can trust",
          body: [
            "The Action Center is a queue of things that changed: an engine stopped naming you, or a group of questions has no coverage. Each opens the screen where you handle it. The content add-on turns some of them into briefs and drafts.",
          ],
          pros: ["Good at separating noise from change", "Cheap", "Page audit included"],
          cons: ["Often tells you what happened, not what to do", "Drafts cost $20 a month per brand"],
          image: shotFile("ziptie-actions", "ZipTie Action Center with cards sorted by severity", "ZipTie's Action Center. December 30, 2026."),
        }),
        tool("otterly", {
          bestFor: "tracking first, with some advice on the side",
          body: [
            "Otterly's recommendations cover missing third-party sources, content gaps and technical issues, taken from your tracked questions. It also has a page audit. On Lite you get three recommendations a week, so expect hints and not a full plan.",
          ],
          pros: ["Same low price", "Page audit for AI readiness", "Recommendations based on your own prompts"],
          cons: ["Limited on Lite", "More open up only at $189"],
          image: shotFile("otterly-recommendations", "OtterlyAI recommendations list for a brand with suggested improvements", "OtterlyAI's recommendations, from its product page on December 30, 2026."),
        }),
      ],
    },
    {
      id: "what-fixes-work",
      title: "Which fixes should a good list contain?",
      blocks: [
        { t: "p", text: "If a tool only ever says “write an article”, it is a content tool with a tracker. AI builds its answers from several kinds of pages. In [our study of 83 ChatGPT answers](/research/chatgpt-software-picks) about software, most of the cited titles were lists or comparisons:" },
        { t: "stats", items: [
          { value: "131 of 152", label: "cited pages had “best” or “top” in the title" },
          { value: "42%", label: "of cited sites we could date were registered in 2026" },
          { value: "0", label: "answers used Reddit, G2, Capterra or Trustpilot" },
        ] },
        { t: "p", text: "So a good list has at least these five kinds of work:" },
        { t: "list", items: [
          "**Get on a page** that AI already reads and that names your rivals. [How to do it](/blog/get-on-the-pages-ai-cites).",
          "**Write a page** that answers a question nobody on your site answers.",
          "**Correct a fact** that AI gets wrong. [How to do it](/blog/fix-wrong-chatgpt-facts).",
          "**Open the door** if a crawler is blocked.",
          "**Fill in a profile** on a directory that AI uses in your category.",
        ] },
      ],
    },
    {
      id: "test",
      title: "A 15-minute test for your trial",
      blocks: [
        { t: "steps", items: [
          { title: "Open the first recommendation", time: "2 minutes", body: "Can you say in one sentence what to do? If not, stop here." },
          { title: "Ask for the evidence", time: "3 minutes", body: "Click through to the answer or page behind it. No evidence means a generic tip." },
          { title: "Try to finish it", time: "8 minutes", body: "Use the draft, if there is one. Would you send it with small edits?" },
          { title: "Find the result screen", time: "2 minutes", body: "Where will you see if it worked? If the answer is “watch the chart”, note your start number today." },
        ] },
        { t: "callout", tone: "tip", title: "Try it on us first", text: "The [free Prominelle scan](/scan) shows you a real fix list for your own site, without a card. Run this test on it." },
      ],
    },
    {
      id: "faq",
      title: "Common questions",
      blocks: [
        { t: "qa", items: [
          { q: "Which AI visibility tool gives recommendations?", a: "All seven here do, in different depth. Prominelle, Searchable and AthenaHQ include drafts. OtterlyAI, HubSpot AEO, ZipTie and Peec AI mainly give advice or signals, with writing in add-ons, bigger plans or your own AI assistant." },
          { q: "Can a tool fix my AI visibility automatically?", a: "Only part of it. A tool can write a page or an email. It cannot make another website add you, and it cannot edit what ChatGPT says." },
          { q: "How do I know if a fix worked?", a: "Ask the same questions before and after, several times, in the same country and app. One changed answer is not proof. Look for the same change over a few weeks." },
          { q: "What is the cheapest tool with drafted fixes?", a: "In this list, Prominelle Pro at $29 a month. We make it, so check with the free scan first." },
        ] },
      ],
    },
  ],
  sources: [
    ...toolSources("prominelle", "otterly", "hubspot", "ziptie", "peec", "searchable", "athenahq"),
    { label: "Our study of the pages ChatGPT cites", href: "/research/chatgpt-software-picks", note: "83 answers, December 15 to 25, 2026" },
    { label: "AthenaHQ platform", href: "https://athenahq.ai/platform", note: `read ${CHECKED}` },
  ],
  related: ["get-on-the-pages-ai-cites", "get-your-saas-recommended-by-chatgpt", "affordable-ai-visibility-tools"],
};
