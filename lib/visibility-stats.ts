import { firstPick, FIRST_PICK_PATH } from "./shortlists/first-pick";
import { study, STUDY_PATH } from "./shortlists/study";

/* The numbers behind /research/ai-visibility-statistics and its CSV.

   Rules: open the original study before adding a number; write who measured
   it, when, on what, and what it can't tell. Never quote a number from
   another statistics page. Our own numbers are counted from saved answers. */

export const STATS_PATH = "/research/ai-visibility-statistics";
export const STATS_UPDATED = "2026-12-31";

export interface Stat {
  value: string;
  /** what the number says, as one full sentence that can be quoted alone */
  text: string;
  /** sample, date range and the limit a careful reader needs */
  basis: string;
  source: string;
  /** ISO date the source published it */
  date: string;
  url: string;
}

export interface StatGroup {
  id: string;
  title: string;
  /** the group's answer in one line */
  sub: string;
  stats: Stat[];
}

export function statGroups(): StatGroup[] {
  const s = study();
  const f = firstPick();
  const reddit = s.expected.find((x) => x.domain === "reddit.com")!.answers;
  const g2 = s.expected.find((x) => x.domain === "g2.com")!.answers;
  return [
    {
      id: "chatgpt-recommendations",
      title: "How ChatGPT picks brands",
      sub: "Our own count of saved ChatGPT answers. It names a different group of tools from one chat to the next.",
      stats: [
        {
          value: `${f.changed} of ${f.topics.length}`,
          text: `The first tool ChatGPT named changed between answers in ${f.changed} of ${f.topics.length} software categories.`,
          basis: `${f.answers} answers, 4 to 7 per question, United States, December 2026. A small sample.`,
          source: "Prominelle", date: "2026-12-31", url: FIRST_PICK_PATH,
        },
        {
          value: `${f.onlySometimes} of ${f.tools}`,
          text: `${f.onlySometimes} of ${f.tools} tools were in some answers and missing from others to the very same question.`,
          basis: `The same ${f.answers} answers.`,
          source: "Prominelle", date: "2026-12-31", url: FIRST_PICK_PATH,
        },
        {
          value: `${s.listPages} of ${s.pages}`,
          text: `${s.listPages} of the ${s.pages} outside pages ChatGPT used had “best” or “top” in the title.`,
          basis: `${s.answers} answers about buying software, December 2026.`,
          source: "Prominelle", date: "2026-12-26", url: STUDY_PATH,
        },
        {
          value: `${s.freshShare}%`,
          text: `${s.freshShare}% of the websites ChatGPT used to pick software were registered in 2026.`,
          basis: `${s.fresh} of ${s.dated} sites with a public registration date. A date can also be an old name registered again.`,
          source: "Prominelle", date: "2026-12-26", url: STUDY_PATH,
        },
        {
          value: `${reddit} and ${g2}`,
          text: `Reddit was linked in ${reddit} and G2 in ${g2} of ${s.answers} ChatGPT answers about which software to buy.`,
          basis: "Links and shown sources only. We can’t see pages ChatGPT read without showing them.",
          source: "Prominelle", date: "2026-12-26", url: STUDY_PATH,
        },
        {
          value: "Under 1%",
          text: "The same question gave the same list of brands twice in fewer than 1 in 100 cases.",
          basis: "2,961 answers from ChatGPT, Claude and Google’s AI, 12 questions, 600 volunteers. One author works at an AI tracking company.",
          source: "SparkToro", date: "2026-01-27",
          url: "https://sparktoro.com/blog/new-research-ais-are-highly-inconsistent-when-recommending-brands-or-products-marketers-should-take-care-when-tracking-ai-visibility/",
        },
      ],
    },
    {
      id: "citations",
      title: "Which pages AI cites",
      sub: "A good place on Google helps, but most cited pages are now outside its first ten results.",
      stats: [
        {
          value: "38%",
          text: "About 38% of the pages cited in Google AI Overviews were also in the top 10 results for that search, down from about 76% in July 2025.",
          basis: "863,000 keywords and 4 million cited pages. Part of the drop may come from a better way of reading the results.",
          source: "Ahrefs", date: "2026-03-02", url: "https://ahrefs.com/blog/ai-overview-citations-top-10/",
        },
        {
          value: "18.2%",
          text: "YouTube made up 18.2% of the AI Overview citations that were not in Google’s top 100 results.",
          basis: "Same study of 863,000 keywords.",
          source: "Ahrefs", date: "2026-03-02", url: "https://ahrefs.com/blog/ai-overview-citations-top-10/",
        },
        {
          value: "About 50%",
          text: "ChatGPT cited about half of the web addresses it found while answering.",
          basis: "1.4 million ChatGPT questions.",
          source: "Ahrefs", date: "2026-04-15", url: "https://ahrefs.com/blog/why-chatgpt-cites-pages/",
        },
        {
          value: "43.8%",
          text: "“Best” lists were 43.8% of the page types found in ChatGPT’s sources.",
          basis: "26,283 source pages from 750 questions.",
          source: "Ahrefs", date: "2025-12-04", url: "https://ahrefs.com/blog/best-lists-research/",
        },
        {
          value: "15%",
          text: "Wikipedia, YouTube and Reddit together were 15% of the sources in Google’s AI summaries.",
          basis: "Real browsing of 900 US adults in March 2025.",
          source: "Pew Research Center", date: "2025-07-22",
          url: "https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/",
        },
      ],
    },
    {
      id: "clicks",
      title: "Clicks and traffic",
      sub: "People click less when an AI answer is there. How much less depends on who measured it.",
      stats: [
        {
          value: "8% vs 15%",
          text: "People clicked a normal Google result in 8% of visits with an AI summary, and in 15% without one.",
          basis: "Real browsing of 900 US adults in March 2025.",
          source: "Pew Research Center", date: "2025-07-22",
          url: "https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/",
        },
        {
          value: "1%",
          text: "People clicked a link inside Google’s AI summary in 1% of visits.",
          basis: "Same Pew study.",
          source: "Pew Research Center", date: "2025-07-22",
          url: "https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/",
        },
        {
          value: "58%",
          text: "The first Google result had a 58% lower click rate when an AI Overview was shown.",
          basis: "300,000 keywords. It shows a link between the two, not proof of cause.",
          source: "Ahrefs", date: "2026-02-04", url: "https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/",
        },
        {
          value: "3.4%",
          text: "Click rates fell 3.4% overall in the nine days after AI Overviews opened in France, and 23.1% on the most affected sites.",
          basis: "963 websites. Nine days is a short time.",
          source: "Ahrefs", date: "2026-09-16", url: "https://ahrefs.com/blog/ai-overviews-france-impact/",
        },
        {
          value: "Over 80%",
          text: "Over 80% of Ahrefs’ own visits from AI went to its free tools, product pages and homepage, not its articles.",
          basis: "One company’s website, where AI search was 0.5% of all traffic.",
          source: "Ahrefs", date: "2025-06-16", url: "https://ahrefs.com/blog/ai-search-traffic-by-page-type-ahrefs/",
        },
      ],
    },
    {
      id: "what-works",
      title: "What seems to help",
      sub: "Being talked about on other sites goes with AI mentions. Technical files alone don’t show the same link.",
      stats: [
        {
          value: "0.74",
          text: "Mentions on YouTube had the strongest link with AI visibility, at about 0.74 on a scale where 1 is a perfect match.",
          basis: "75,000 brands. Big brands have more of everything, so this is not proof of cause.",
          source: "Ahrefs", date: "2025-12-12", url: "https://ahrefs.com/blog/ai-brand-visibility-correlations/",
        },
        {
          value: "0.19",
          text: "The number of pages on a brand’s own site had a weak link with AI visibility, at about 0.19.",
          basis: "Same 75,000 brands.",
          source: "Ahrefs", date: "2025-12-12", url: "https://ahrefs.com/blog/ai-brand-visibility-correlations/",
        },
        {
          value: "+2.2%",
          text: "Adding schema changed ChatGPT citations by 2.2%, too little to tell from no change.",
          basis: "1,885 pages against 4,000 similar ones. Google AI Overviews citations went down 4.6%.",
          source: "Ahrefs", date: "2026-05-11", url: "https://ahrefs.com/blog/schema-ai-citations/",
        },
        {
          value: "97%",
          text: "97% of llms.txt files got no visit at all in May 2026.",
          basis: "137,210 websites. 28% of them had the file.",
          source: "Ahrefs", date: "2026-06-15", url: "https://ahrefs.com/blog/llmstxt-study/",
        },
        {
          value: "36%",
          text: "Google AI Mode cited 36% of new test pages within a day. ChatGPT cited 42% of them by day 30.",
          basis: "81 test pages by one publisher.",
          source: "Semrush", date: "2025-12-10", url: "https://www.semrush.com/blog/how-fast-do-ai-search-platforms-cite-new-content/",
        },
      ],
    },
    {
      id: "use",
      title: "How many people use it",
      sub: "ChatGPT is a mass habit now, and Google shows AI answers most on long questions.",
      stats: [
        {
          value: "1.2 billion",
          text: "ChatGPT has 1.2 billion weekly users.",
          basis: "OpenAI’s own figure.",
          source: "OpenAI", date: "2026-11-10", url: "https://openai.com/index/introducing-businesses-chatgpt/",
        },
        {
          value: "53% vs 8%",
          text: "Google showed an AI summary on 53% of searches with ten or more words, and on 8% of searches with one or two.",
          basis: "Real browsing of 900 US adults in March 2025. The share may be different now.",
          source: "Pew Research Center", date: "2025-07-22",
          url: "https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/",
        },
      ],
    },
  ];
}

const cell = (v: string) => {
  const safe = /^[=+\-@]/.test(v) ? `'${v}` : v;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function statsCsv(origin: string) {
  const rows = [
    ["topic", "value", "statistic", "basis", "source", "published", "url"],
    ...statGroups().flatMap((g) => g.stats.map((s) => [g.title, s.value, s.text, s.basis, s.source, s.date, s.url.startsWith("/") ? origin + s.url : s.url])),
  ];
  return `${rows.map((r) => r.map(cell).join(",")).join("\n")}\n`;
}
