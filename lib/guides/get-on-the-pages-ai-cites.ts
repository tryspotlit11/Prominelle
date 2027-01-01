import type { Guide } from "@/lib/docs/types";

export const guide: Guide = {
  slug: "get-on-the-pages-ai-cites",
  title: "How to get listed on the pages AI cites: a practical checklist",
  seoTitle: "How to Get Listed on the Pages AI Cites",
  excerpt:
    "Find pages cited in AI answers, identify relevant opportunities and check the results of your outreach over time.",
  verdict: [
    { label: "Start with", text: "The lists AI already reads for your buyer questions, where a rival is named and you are not." },
    { label: "Send", text: "A short note to the writer: who you are, where you fit, a free account to test." },
    { label: "Skip", text: "Fake reviews, hidden paid posts and big review sites that never show up in your answers." },
    { label: "Then", text: "Ask the same questions again after a few weeks and compare." },
  ],
  category: "How-to",
  cover: "fix",
  published: "2026-10-01",
  updated: "2026-12-31",
  author: { name: "Prominelle team", role: "Research & product" },
  basis:
    "Based on how Prominelle's scans record the pages behind each answer (real ChatGPT answers, collected live), plus the FTC's public [endorsement guidance](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-255) on disclosure. It is a working method, not a promise: getting listed makes a mention possible, not certain.",
  sections: [
    {
      id: "before-you-start",
      title: "Before you start",
      blocks: [
        {
          t: "p",
          text: "AI answers can cite review sites, roundups, directories and brand pages. In [83 ChatGPT answers about software](/research/chatgpt-software-picks), \"best tools\" lists made up most of the cited pages. For your buyer questions, check which sources appear and whether they describe your product accurately. [How AI search uses sources](/blog/how-ai-picks-brands).",
        },
        {
          t: "p",
          text: "This checklist uses the fictional brand **Acme Email**, a small email marketing tool, as the running example. Plan on a few hours to build the list, then steady work over several weeks.",
        },
        {
          t: "callout",
          tone: "warn",
          title: "The ground rules",
          text: "No fake reviews, no sock-puppet accounts, no paid posts dressed up as opinions. If you work for the brand or for an agency the brand pays, say so. The FTC's [endorsement guidance](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-255) says a connection readers wouldn't expect should be disclosed clearly. Spam also tends to get removed, and it can damage the brand on the very pages you're trying to win.",
        },
      ],
    },
    {
      id: "find-the-pages",
      title: "Step 1: find the pages AI reads and sort them",
      time: "about 1–2 hours",
      blocks: [
        { t: "image", src: "/images/blog/sources.webp", w: 1600, h: 1168, alt: "An earlier Prominelle scan listing cited sites and source gaps", caption: "A historical Prominelle scan showing source sites and gaps. Check each page before deciding whether it is relevant to your business." },
        {
          t: "steps",
          items: [
            {
              title: "Pick 5 to 10 buyer questions",
              body: "Write them the way a buyer would ask. For Acme Email: “best email tool for a small online shop”, “cheaper Mailchimp alternative”, “email tool with easy automations”. Leave out questions that contain your brand name; they don't show discovery.",
            },
            {
              title: "Ask each question several times",
              body: "Answers and their sources change between runs. Record every source link, not just the first answer.",
            },
            {
              title: "Count how often each page shows up",
              body: "A page used for many questions, across many runs, matters more than one that appears once.",
            },
            {
              title: "Mark where you're missing",
              body: "Open each page and check by hand: does it mention you? Does it mention your competitors? Pages that name competitors but not you go to the top of the list.",
            },
          ],
        },
        {
          t: "callout",
          tone: "tip",
          text: "Prominelle does the asking and counting for you, and asks again each week when tracking is on. The Sources page lists every site and page your answers were built from, with a **Gaps** view of cited sites that aren't your own. You still need to open the key pages and confirm who they list.",
        },
        {
          t: "callout",
          tone: "note",
          title: "Do not start with the famous sites",
          text: "In [88 ChatGPT answers](/research/chatgpt-first-pick) about software, the sites used most were small list sites like softwarecompare.net (13 answers) and itechguides.com (11). In the 83 answers we checked for them, G2, Capterra and Reddit were used in none. Smaller sites are also easier to reach: you can often email the person who wrote the page. Check your own questions first, because other topics differ.",
        },
        {
          t: "p",
          text: "Then sort your list by type, because each type needs a different approach:",
        },
        {
          t: "table",
          head: ["Type", "Example for Acme Email", "Your move", "Who controls it"],
          rows: [
            ["**Review profile**", "Acme Email's page on a software review site", "Claim it, complete it, ask real customers for reviews", "The platform, plus your customers"],
            ["**Roundup**", "“The 8 best email marketing apps” on a tech blog", "Pitch the writer with facts and a trial", "The writer or editor"],
            ["**Directory**", "An “email marketing software” category page", "Submit or complete a listing", "The directory owner"],
            ["**Community thread**", "A forum post asking for newsletter tool advice", "Answer helpfully, with disclosure", "The community and its moderators"],
          ],
        },
        {
          t: "figure",
          fragment: "sources",
          caption: "What the list looks like with real data: the sites ChatGPT cited most when we scanned Tally, a form builder.",
        },
      ],
    },
    {
      id: "review-profiles-and-directories",
      title: "Step 2: review profiles and directories",
      blocks: [
        {
          t: "p",
          text: "Start with profiles you can update and categories that fit your product.",
        },
        {
          t: "list",
          items: [
            "**Claim your profile** where the platform allows it. Fill in the category, pricing, main features, integrations and who the product is for.",
            "**Use the buyer's words.** If buyers ask about “small online shops”, say clearly that Acme Email is built for small ecommerce teams, if that's true.",
            "**Ask real customers for honest reviews.** Ask all of them, not only the happy ones. Follow each platform's rules on incentives.",
            "**Keep facts current.** Old prices and dead features on a profile can travel straight into an answer.",
            "**Get into the right category.** Being listed under the wrong category can keep you off the page that “best X” searches return.",
          ],
        },
      ],
    },
    {
      id: "roundups",
      title: "Step 3: roundup articles",
      blocks: [
        {
          t: "p",
          text: "Roundups are often the most valuable pages, because they already answer the “which one should I pick” question. You can't edit them, so you have to give the writer a good reason to include you.",
        },
        {
          t: "steps",
          items: [
            {
              title: "Check if the article is maintained",
              body: "Look for a recent “updated” date or a pattern of yearly refreshes. A writer who updates the list is a writer who might add you.",
            },
            {
              title: "Find the right person",
              body: "Usually the named author or the site's editor. Use the contact route the site publishes.",
            },
            {
              title: "Send a short, specific note",
              body: "Say who you are and who you work for. Explain in two lines where Acme Email fits that list (for example, “simple automations for small shops”). Offer a free account so they can test it. No pressure, no payment for placement.",
            },
            {
              title: "Make it easy to be accurate",
              body: "Link a clear pricing page and a feature page. Writers repeat what's easy to verify.",
            },
          ],
        },
        {
          t: "callout",
          tone: "note",
          text: "Many sites offer paid or affiliate listings. If you take one, it's the site's job to label it, and yours not to present it as an independent review.",
        },
      ],
    },
    {
      id: "community-threads",
      title: "Step 4: community threads",
      blocks: [
        {
          t: "p",
          text: "Forum and community threads show up because they hold first-hand experience. That's exactly why spam there backfires.",
        },
        {
          t: "list",
          items: [
            "**Read the community's rules first.** Many forums limit or ban self-promotion.",
            "**Answer the question that was asked.** Compare honestly, including other tools, and say when Acme Email is not the right fit.",
            "**Disclose every time.** “I work on Acme Email” or “my agency works with Acme Email”, in the comment itself.",
            "**Use one real account.** Never post as fake customers or upvote your own comments from other accounts.",
            "**Don't revive old threads only to drop a link.** Add something useful or leave it.",
          ],
        },
      ],
    },
    {
      id: "measure-with-a-rescan",
      title: "Step 5: measure with a re-scan",
      blocks: [
        {
          t: "p",
          text: "Getting listed is the work. Whether answers change is the result, and it needs a fair test.",
        },
        {
          t: "list",
          items: [
            "**Keep the same questions.** Re-run the exact question set from Step 1. New wording means a new test.",
            "**Give it time.** A new review or roundup line has to be found by search before an answer can use it. Re-check over weeks, not hours.",
            "**Compare rates, not single answers.** “Named in 1 of 3 runs, now 3 of 3” is a signal. One new mention may be noise.",
            "**Check the source too.** Did the page you worked on start appearing as a source, and does it now name you?",
            "**Write down what you did and when.** Without a log, you can't connect a change to an action.",
          ],
        },
        {
          t: "p",
          text: "Even then, be careful with cause and effect. Answers move for many reasons, so report what changed alongside what you did, not as proof that one action caused it.",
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
              q: "Which page type should I start with?",
              a: "Start with pages that appear most often in your answers and name competitors but not you. If several are review profiles or directories, start there, because you control more of the work.",
            },
            {
              q: "Should I pay to be included in a roundup?",
              a: "That's a business decision, but be honest about it. Paid placements should be labelled by the site, and you shouldn't describe them as independent recommendations.",
            },
            {
              q: "Will adding llms.txt or schema markup get me cited?",
              a: "Don't count on it. Google says you don't need special AI files or schema to appear in its [AI features](https://developers.google.com/search/docs/appearance/ai-features). Being listed on the pages answers are built from is the more direct lever.",
            },
          ],
        },
        {
          t: "p",
          text: "Ready to build your list? [Check your ChatGPT visibility free](/tools/chatgpt-visibility-checker) to see the pages behind your buyers' answers, then read [how the Sources page works](/docs/sources).",
        },
      ],
    },
  ],
  related: ["see-which-websites-chatgpt-cites", "how-ai-picks-brands", "ai-visibility-tools-that-give-fixes"],
};
