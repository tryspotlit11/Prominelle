/* What was really shipped, newest first. Rendered by /changelog.

   Rules (AGENTS.md, website v2):
   · Only things that exist in the code. A plan, draft or proposal never
     goes here. "Shipped" = in the code; it does not mean every visitor has
     it on the deployed site yet.
   · One line each, plain English. Tag: New / Improved / Fixed.
   · To add an entry, put it at the TOP of CHANGELOG with an ISO date.

   Sources for the entries below: `git log` (5d18618, 9ba7439, 0be5260,
   3dfd04e), docs/PRODUCT_CONTEXT.md §5 + decision history, and
   docs/MARKETING_CONTEXT.md §2 + decision history. */

export type ChangeTag = "New" | "Improved" | "Fixed";

export type ChangelogEntry = {
  /** ISO date, YYYY-MM-DD */
  date: string;
  title: string;
  /** One plain line. */
  body: string;
  tag: ChangeTag;
};

export const CHANGELOG: ChangelogEntry[] = [
  /* ── 26 Dec 2026 ── */
  {
    date: "2026-12-26",
    title: "Spotlit is now Prominelle",
    body: "New name, new address: prominelle.com. Your account, brands, reports and plan stay the same. Sign in once more on the new address.",
    tag: "New",
  },
  /* ── 25 Dec 2026 ── */
  {
    date: "2026-12-25",
    title: "Google AI Mode and Gemini",
    body: "Every scan now asks ChatGPT, Google AI Mode and Gemini. Switch between them at the top of any report.",
    tag: "New",
  },
  {
    date: "2026-12-25",
    title: "Check any of 34 countries",
    body: "AI names different brands in different places. Pick the countries where you sell.",
    tag: "New",
  },
  {
    date: "2026-12-25",
    title: "Two plans: Pro and Growth",
    body: "Pro is $29 a month, checked every week. Growth is $99 a month for up to 3 brands, checked every day.",
    tag: "New",
  },
  {
    date: "2026-12-25",
    title: "Recommendations, in one clear list",
    body: "Write content, get listed, join conversations and fix AI's mistakes. Best first, with the draft written for you.",
    tag: "Improved",
  },
  {
    date: "2026-12-25",
    title: "Write it for me",
    body: "Pick a buyer question and get a full, sourced page draft in a few minutes.",
    tag: "New",
  },
  {
    date: "2026-12-25",
    title: "Faster setup",
    body: "Three setup pages became one check page.",
    tag: "Improved",
  },
  /* ── 18 Dec 2026 ── */
  {
    date: "2026-12-18",
    title: "Ask AI",
    body: "An assistant that knows your answers, rivals and sources. Ask what to do next, or have it write.",
    tag: "New",
  },
  {
    date: "2026-12-18",
    title: "Send drafts to your site",
    body: "Connect WordPress, Ghost, Webflow, Shopify or a webhook, and use Prominelle inside Claude, ChatGPT or Cursor.",
    tag: "New",
  },
  /* ── 1 Oct 2026 ── */
  {
    date: "2026-10-01",
    title: "Trust pages: Method, Compare, Changelog and AI facts",
    body: "How every answer is made, a dated comparison with five alternatives, this changelog, and plain facts with an llms.txt copy.",
    tag: "New",
  },
  {
    date: "2026-10-01",
    title: "Sample report page removed",
    body: "Visitors see the product on the site itself, and go straight into the app after a scan.",
    tag: "Improved",
  },
  {
    date: "2026-10-01",
    title: "Visibility dashboard, rebuilt",
    body: "Overview, Prompts, Sources and Competitors now open with a one-line verdict, show your rank on every number, and add an AI Radar view.",
    tag: "New",
  },
  {
    date: "2026-10-01",
    title: "Read any answer in full",
    body: "A chat-style view with the brands named, the pages read and the search behind each answer.",
    tag: "New",
  },
  {
    date: "2026-10-01",
    title: "A page for every prompt",
    body: "Summary, Answers, Sources and Searches tabs for each question you track.",
    tag: "New",
  },
  {
    date: "2026-10-01",
    title: "Sources: sites, pages and gaps",
    body: "See what AI reads by site or by page, filter to the gaps, and sort them by a 0–100 gap score.",
    tag: "New",
  },
  {
    date: "2026-10-01",
    title: "Fan-outs",
    body: "Predicted searches behind each prompt, each checked against your own pages. Labelled “Predicted” everywhere.",
    tag: "New",
  },
  {
    date: "2026-10-01",
    title: "Sidebar you can fold",
    body: "Three groups instead of four, and a slim icon rail (Ctrl/Cmd + B).",
    tag: "Improved",
  },
  {
    date: "2026-10-01",
    title: "Honest brand ranking",
    body: "Brands the answers ranked in at least 2 answers now count, even if you didn't add them. Before, only your 5 rivals did.",
    tag: "Fixed",
  },

  /* ── 30 Sep 2026 ── */
  {
    date: "2026-09-30",
    title: "No locked features",
    body: "Everyone gets everything that is built. The only limit is fair use of 20 scans a month.",
    tag: "Improved",
  },
  {
    date: "2026-09-30",
    title: "Dashboard opens on the brand you just scanned",
    body: "A remembered brand from another account, or a deleted one, no longer empties the dashboard.",
    tag: "Fixed",
  },
  {
    date: "2026-09-30",
    title: "Empty searches no longer count as “not named”",
    body: "If the web search returns nothing, the scan retries, then drops the country bias, instead of scoring a blank answer.",
    tag: "Fixed",
  },

  /* ── 29 Sep 2026 ── */
  {
    date: "2026-09-29",
    title: "New scan setup, one step per page",
    body: "Your brand with country and language, competitors with logos, and questions you can switch on or off, extend with AI ideas or write yourself.",
    tag: "New",
  },
  {
    date: "2026-09-29",
    title: "Market per question",
    body: "Each question keeps its country and language, so weekly re-checks ask the same way.",
    tag: "New",
  },
  {
    date: "2026-09-29",
    title: "Free plan, no card",
    body: "A free account gets the full dashboard.",
    tag: "New",
  },

  /* ── 28 Sep 2026 ── */
  {
    date: "2026-09-28",
    title: "Scan flow: read, confirm, scan",
    body: "We read your site first and show a real first finding before any sign-up. The full scan is saved to a free account.",
    tag: "New",
  },
  {
    date: "2026-09-28",
    title: "Brand report, rebuilt",
    body: "One report per brand, with filters and visibility over time.",
    tag: "Improved",
  },

  /* ── 26 Sep 2026 ── */
  {
    date: "2026-09-26",
    title: "New design across site and app",
    body: "A dark, calmer design for the website, report, sign-in pages and app.",
    tag: "Improved",
  },
  {
    date: "2026-09-26",
    title: "Plainer, more honest copy",
    body: "The engine is described as it is, and stats we couldn't source were removed.",
    tag: "Improved",
  },
  {
    date: "2026-09-26",
    title: "Research page percentages",
    body: "The average mention rate printed as 6667% because of a unit bug. It now reads correctly.",
    tag: "Fixed",
  },

  /* ── 12 Sep 2026 ── */
  {
    date: "2026-09-12",
    title: "Four free tools",
    body: "AI crawler check, robots.txt check, llms.txt generator and schema generator. No sign-up.",
    tag: "New",
  },
  {
    date: "2026-09-12",
    title: "Site audit",
    body: "Checks whether AI crawlers can reach your site and whether your pages are ready to be quoted.",
    tag: "New",
  },
  {
    date: "2026-09-12",
    title: "Fix playbooks and a before/after record",
    body: "Step-by-step fixes for each gap, and a dated record of what changed after each one.",
    tag: "New",
  },
  {
    date: "2026-09-12",
    title: "Weekly re-checks",
    body: "Tracked brands are scanned again every 7 days, with a log of each run and what changed since the last scan.",
    tag: "New",
  },
  {
    date: "2026-09-12",
    title: "Agency mode",
    body: "Keep several client brands in one account, each with its own record.",
    tag: "New",
  },
  {
    date: "2026-09-12",
    title: "Research page",
    body: "What our own scan data shows about how answers vary, with its limits.",
    tag: "New",
  },

  /* ── 21 Aug 2026 ── */
  {
    date: "2026-08-21",
    title: "About page",
    body: "Who Prominelle is for and how it works.",
    tag: "New",
  },

  /* ── 16 Aug 2026 ── */
  {
    date: "2026-08-16",
    title: "Accounts",
    body: "Sign up with an email code, sign in with a password or Google, reset a password, or delete your account.",
    tag: "New",
  },

  /* ── 25 Jul 2026 ── */
  {
    date: "2026-07-25",
    title: "First version",
    body: "A scan engine, a 0–100 visibility score with share of voice, and a shareable report.",
    tag: "New",
  },
];

/* Entries grouped by date, newest first (keeps file order within a day). */
export function changelogByDate(entries: ChangelogEntry[] = CHANGELOG): { date: string; entries: ChangelogEntry[] }[] {
  const groups = new Map<string, ChangelogEntry[]>();
  for (const e of entries) {
    const list = groups.get(e.date) ?? [];
    list.push(e);
    groups.set(e.date, list);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? 1 : a > b ? -1 : 0))
    .map(([date, list]) => ({ date, entries: list }));
}

/* "2026-10-01" → "1 October 2026" (fixed, locale-independent). */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function formatChangeDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
