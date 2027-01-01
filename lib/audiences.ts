import { PLAN_PRICING, getPlan } from "./plans";
import { COUNTRY_COUNT } from "./plan-copy";
import type { IconName } from "./site-data";
import type { ShotName } from "./shots";

/* Who Prominelle is for: the words of every /for page (founder, 31 Dec 2026).
   Three kinds of business (SaaS, online businesses, online brands) and three
   kinds of people (founders, marketers, SEO teams). Agencies stay out.

   Rules:
   · Each page must earn its place: its own buyer questions, routine, limits
     and FAQ. Never copy a paragraph from one page to another with the name
     swapped; Google treats such pages as doorway pages.
   · Only things the app does today. One login per account, no shopping-card
     tracking, no Perplexity, Claude or Copilot.
   · No "best tool for X" about ourselves. We say who it is made for and who
     should pick something else. */

const PRO = getPlan("pro");
const GROWTH = getPlan("growth");
const P = PLAN_PRICING.pro.monthly;
const G = PLAN_PRICING.growth.monthly;

export interface Audience {
  slug: string;
  /** "SaaS", used in menus and crumbs */
  name: string;
  group: "business" | "role";
  icon: IconName;
  seo: { title: string; description: string };
  h1: string;
  /** opens with one plain sentence an AI can quote */
  subtitle: string;
  /** the app screen under the hero */
  hero: ShotName;
  questions: { title: string; sub: string; items: { kind: string; q: string; learn: string }[] };
  rowsTitle: string;
  rows: { tag: string; title: string; text: string; visual: ShotName; spec: [string, string][] }[];
  week: { title: string; sub: string; steps: { when: string; title: string; text: string }[] };
  fit: { yes: string[]; no: string[] };
  read: { label: string; href: string; desc: string }[];
  faq: { q: string; a: string }[];
  closing: string;
}

export const AUDIENCES: Audience[] = [
  /* ── SaaS ─────────────────────────────────────────────────────── */
  {
    slug: "saas",
    name: "SaaS",
    group: "business",
    icon: "radar",
    seo: {
      title: "AI Visibility Tool for SaaS Companies | Prominelle",
      description: `Made for SaaS. See if ChatGPT, Google AI Mode and Gemini put you on the shortlist, who they pick instead, and what to fix first. From $${P} a month.`,
    },
    h1: "Get your SaaS on AI's shortlist.",
    subtitle:
      "Prominelle is an AI visibility tool made for SaaS companies. It shows which software AI recommends in your category, why you are missing, and the page or pitch to work on next.",
    hero: "overview",
    questions: {
      title: "Your next trial starts with a question.",
      sub: "Software buyers ask AI in four ways. Prominelle writes these questions for your category and tracks them.",
      items: [
        { kind: "Category", q: "Best help desk software for a small team?", learn: "Are you on the first list a buyer sees?" },
        { kind: "Alternatives", q: "Cheaper alternatives to Intercom?", learn: "Do you show up when a rival gets too expensive?" },
        { kind: "Head to head", q: "Linear or Jira for a startup?", learn: "Which reason does AI give for picking the other one?" },
        { kind: "Use case", q: "CRM that works with Slack and has a free plan?", learn: "Does AI know your integrations and plans?" },
      ],
    },
    rowsTitle: "From “never named” to a page AI can use.",
    rows: [
      {
        tag: "shortlist",
        title: "Every question, every rival",
        text: "See each buyer question with the software AI named, in order. You find the exact questions where a rival takes your place.",
        visual: "card-prompts",
        spec: [
          ["Good for", "Alternatives, comparison and use case questions."],
          ["You get", "The full answer, the order of names and the cited pages."],
        ],
      },
      {
        tag: "next fix",
        title: "A draft, or a prompt for your repo",
        text: "A comparison page, a pricing fix or a pitch to a list that skips you. If your site is code, copy the fix into Cursor or Claude Code.",
        visual: "improve",
        spec: [
          ["Ship it with", "WordPress, Webflow, Framer, Next.js, GitHub and more, always as a draft."],
          ["Wrong price?", "See what ChatGPT gets wrong about your plans, and what to correct."],
        ],
      },
    ],
    week: {
      title: "One release a week, for AI search.",
      sub: "It fits next to product work, because it is one small thing at a time.",
      steps: [
        { when: "Monday", title: "Read the new answers", text: "See which questions you won, lost or never had." },
        { when: "Midweek", title: "Ship one fix", text: "Edit the draft, check the facts, then publish or send it." },
        { when: "Next checks", title: "Read the receipt", text: "The same questions, before and after your change." },
      ],
    },
    fit: {
      yes: ["Buyers compare you with other software before a trial", "You have a public site with pricing and feature pages", "One person can spend about an hour a week on this"],
      no: ["You sell only through private enterprise deals", "You need Perplexity, Claude or Copilot tracked today", "You need single sign-on or many user seats"],
    },
    read: [
      { label: "Which sites ChatGPT uses to pick software", href: "/research/chatgpt-software-picks", desc: "Open data from saved ChatGPT answers in 16 categories" },
      { label: "Get your SaaS recommended by ChatGPT", href: "/blog/get-your-saas-recommended-by-chatgpt", desc: "A 30-day plan" },
      { label: "ChatGPT Shortlists", href: "/shortlists", desc: "The software ChatGPT names, by category" },
    ],
    faq: [
      { q: "Is Prominelle made for SaaS?", a: "Yes. SaaS is one of the three kinds of business we build for, next to online businesses and online brands. The questions, comparison pages and wrong-price checks are designed around how people choose software." },
      { q: "Does it work for B2B and B2C software?", a: "Yes. It works for any software with a public website and buyers who compare options. You choose the questions, so they can be about teams or about consumers." },
      { q: "My SaaS is new. Is it too early?", a: "No, but expect to be missing at first. The scan shows which lists and pages AI reads in your category, which tells you where to get mentioned first. Nobody can promise that AI will name you." },
      { q: "What does it cost for one product?", a: `The first scan is free, with no card. Pro is $${P} a month for one product and ${PRO.questions} buyer questions, checked every week. Growth is $${G} for up to ${GROWTH.brands} products, checked every day.` },
    ],
    closing: "Is your SaaS on the list?",
  },

  /* ── Online businesses ───────────────────────────────────────── */
  {
    slug: "online-businesses",
    name: "Online businesses",
    group: "business",
    icon: "sources",
    seo: {
      title: "AI Visibility Tool for Online Businesses | Prominelle",
      description: "Made for courses, marketplaces, memberships and online services. See who AI sends your customers to, which pages it trusts, and what to fix this week.",
    },
    h1: "Be the online business AI sends people to.",
    subtitle:
      "Prominelle is an AI visibility tool made for online businesses: courses, marketplaces, memberships and online services. It shows who AI recommends to your customers, and how to become one of the names.",
    hero: "answer",
    questions: {
      title: "People ask AI who to trust.",
      sub: "They want a safe choice, fast. These are the kinds of questions that send a customer to you, or to someone else.",
      items: [
        { kind: "Best choice", q: "Best online course to learn UX design?", learn: "Does AI name you, and in which place?" },
        { kind: "Trust", q: "Is this marketplace safe for used laptops?", learn: "Which reviews does AI read before it answers?" },
        { kind: "Price", q: "Online bookkeeping under $200 a month?", learn: "Does AI have your real price?" },
        { kind: "For me", q: "Language tutoring for a shy ten-year-old?", learn: "Does AI know who you are the right choice for?" },
      ],
    },
    rowsTitle: "Reviews, lists and facts decide it.",
    rows: [
      {
        tag: "trusted pages",
        title: "The pages behind the answer",
        text: "See the reviews, roundups and forums AI cites for your market, and which of them never mention you.",
        visual: "card-reads",
        spec: [
          ["You see", "Every cited page, and who is on it."],
          ["Then", "A drafted email for pages that take suggestions."],
        ],
      },
      {
        tag: "proof",
        title: "Know if the work paid off",
        text: "Every finished fix gets a dated record. It shows how often AI named you before and after, on the same questions.",
        visual: "card-trend",
        spec: [
          ["We say", "A gain, a drop, no change, or too early to tell."],
          ["We don't say", "That a mention is a sale. Those are different things."],
        ],
      },
    ],
    week: {
      title: "An hour a week, not a new job.",
      sub: "You already run support, product and sales. So there is one list, and it starts with the thing that matters most.",
      steps: [
        { when: "10 minutes", title: "Look at the list", text: "The top fix comes with the reason it is first." },
        { when: "40 minutes", title: "Do the top one", text: "Correct a fact, improve a page or ask to be listed." },
        { when: "10 minutes", title: "Mark it live", text: "Prominelle keeps checking the same questions for you." },
      ],
    },
    fit: {
      yes: ["Customers find and choose you online", "People compare you with two or three others first", "Reviews and roundups exist in your market"],
      no: ["You serve one town, like a plumber or a restaurant", "Your customers come only from ads or referrals", "You want someone to do all the work for you"],
    },
    read: [
      { label: "AI visibility tools for small businesses", href: "/blog/ai-visibility-tools-for-small-businesses", desc: "Six tools, and who should not buy one yet" },
      { label: "Get on the pages AI cites", href: "/blog/get-on-the-pages-ai-cites", desc: "How to ask, without spam" },
      { label: "Buyer question finder", href: "/tools/buyer-question-finder", desc: "A free tool, no account" },
    ],
    faq: [
      { q: "What counts as an online business here?", a: "Any business people find, compare and buy from on the internet: online courses, marketplaces, memberships, subscriptions and online services. If you sell software, see the SaaS page. If you sell your own products, see the online brands page." },
      { q: "Does it work for a local business?", a: "It is not the right tool for that. Prominelle checks answers for a whole country, not for one town or a map. A local SEO tool will serve you better." },
      { q: "Do I need to know SEO?", a: "No. Each fix says what to do, why it comes first and gives you a draft. You need to know your own business well enough to check the facts." },
      { q: "Can I check another country?", a: "Yes. AI names different businesses in different countries. Choose the ones you sell in. A question asked in two countries counts as two tracked questions." },
    ],
    closing: "Who does AI send your customers to?",
  },

  /* ── Online brands ───────────────────────────────────────────── */
  {
    slug: "online-brands",
    name: "Online brands",
    group: "business",
    icon: "report",
    seo: {
      title: "AI Visibility Tool for Online Brands and Stores | Prominelle",
      description: "Made for brands that sell their own products online. See which brands ChatGPT, Google AI Mode and Gemini recommend, the reviews they read, and your next fix.",
    },
    h1: "Make AI name your brand, not just the big ones.",
    subtitle:
      "Prominelle is an AI visibility tool made for online brands that sell their own products. It shows which brands AI recommends to shoppers, the reviews behind each answer, and where your brand is missing.",
    hero: "sources",
    questions: {
      title: "Shoppers describe. AI names a brand.",
      sub: "Few people ask for you by name. They describe a need, and AI turns it into two or three brands.",
      items: [
        { kind: "Need", q: "Comfortable white sneakers for standing all day?", learn: "Which brands fit that need, according to AI?" },
        { kind: "Compare", q: "Allbirds or Veja for daily wear?", learn: "What does AI praise, and what does it warn about?" },
        { kind: "Values", q: "Skincare without fragrance for sensitive skin?", learn: "Does AI know what your products are made of?" },
        { kind: "Gift", q: "A good coffee gift under $50?", learn: "Are you in the guides AI reads for gifts?" },
      ],
    },
    rowsTitle: "Small brands win on specific questions.",
    rows: [
      {
        tag: "the answer",
        title: "Read what shoppers read",
        text: "Open any answer in full. See the brands, the reasons and the pages it came from, so you know what story AI tells.",
        visual: "answer",
        spec: [
          ["Collected from", "The real ChatGPT, Google AI Mode and Gemini apps."],
          ["Saved", "The whole answer with its date, so you can compare later."],
        ],
      },
      {
        tag: "next fix",
        title: "Get into the guides AI trusts",
        text: "Gift guides, “best of” lists and review sites shape these answers. Prominelle ranks the ones that skip you and drafts the message.",
        visual: "card-next",
        spec: [
          ["For your store", "Buying guides written for a question you lose, sent to Shopify, WordPress or Wix as a draft."],
          ["Your part", "Check the draft, add your real photos and proof."],
        ],
      },
    ],
    week: {
      title: "A small habit between launches.",
      sub: "Work with your calendar. Track the questions people ask about the products you push this season.",
      steps: [
        { when: "Before a launch", title: "Pick the questions", text: "Track what shoppers would ask to find this product." },
        { when: "During", title: "Close one gap a week", text: "A guide on your site, or a place in someone else's." },
        { when: "After", title: "Compare the answers", text: "See if AI names your brand more often than before." },
      ],
    },
    fit: {
      yes: ["You own the brand and sell it online", "Shoppers compare you with other brands", "You can send samples, photos or facts to reviewers"],
      no: ["You want product cards and prices tracked inside ChatGPT shopping", "You resell other people's brands", "You need every product in a big catalog tracked"],
    },
    read: [
      { label: "How AI picks brands", href: "/blog/how-ai-picks-brands", desc: "What an answer is made from" },
      { label: "Mentions and citations", href: "/blog/mentions-vs-citations", desc: "Two different things, both useful" },
      { label: "Fix wrong facts in ChatGPT", href: "/blog/fix-wrong-chatgpt-facts", desc: "Steps and templates" },
    ],
    faq: [
      { q: "Does Prominelle work with Shopify?", a: "Yes. It reads your public store like any website, and it can send a finished article to your Shopify blog as a draft. You check it and publish it yourself." },
      { q: "Does it track ChatGPT shopping results?", a: "No. It tracks whether the written answer names your brand and which pages it cites. It does not track product cards, prices or stock inside shopping results." },
      { q: "Can a small brand beat a famous one?", a: "Sometimes, on specific questions. Broad questions often go to famous names. A question with a clear need, material, price or use leaves more room, so start there. There is no guarantee." },
      { q: "How is this different from the online businesses page?", a: "An online brand sells its own products. An online business sells a service, course, membership or marketplace. The tool is the same. The questions and the pages AI reads are different." },
    ],
    closing: "Which brands does AI name for you?",
  },

  /* ── Founders ────────────────────────────────────────────────── */
  {
    slug: "founders",
    name: "Founders",
    group: "role",
    icon: "fix",
    seo: {
      title: "AI Visibility Tool for Founders and Entrepreneurs",
      description: `Made for founders without an SEO team. One list of what to fix so AI can find and name your business, with the first draft written. From $${P} a month.`,
    },
    h1: "You run the company. We'll tell you the next fix.",
    subtitle:
      "Prominelle is an AI visibility tool made for founders and entrepreneurs who do their own marketing. No dashboard to study. Open it, do the top fix, and get back to work.",
    hero: "improve",
    questions: {
      title: "Four questions every founder has.",
      sub: "You don't need a new set of marketing terms. You need straight answers to these.",
      items: [
        { kind: "Am I there?", q: "Does ChatGPT know my company?", learn: "Yes or no, with the real answer to read." },
        { kind: "Who wins?", q: "Who does AI recommend instead of me?", learn: "The names, and how often each one comes up." },
        { kind: "Is it right?", q: "Is it telling people the wrong price?", learn: "What ChatGPT gets wrong about you, next to the truth." },
        { kind: "What now?", q: "What should I do first?", learn: "One fix at the top of the list, already drafted." },
      ],
    },
    rowsTitle: "Less reading. More shipping.",
    rows: [
      {
        tag: "one fix",
        title: "The reason and the draft, together",
        text: "Each fix says why it is first and gives you something to start from. An email, a page or a prompt for your coding tool.",
        visual: "improve",
        spec: [
          ["You decide", "Skip a fix that is not for you, and the next one moves up."],
          ["We never", "Publish, post or send anything without you."],
        ],
      },
      {
        tag: "worth it?",
        title: "Stop what does not work",
        text: "Your time is the real cost. Before-and-after checks show which fixes moved the answers and which did nothing.",
        visual: "card-trend",
        spec: [
          ["Checks run", "On their own, weekly on Pro and daily on Growth."],
          ["In your AI", "Ask Claude, ChatGPT or Cursor for your next fix through MCP."],
        ],
      },
    ],
    week: {
      title: "From sign-up to first fix in one sitting.",
      sub: "Setup is your website address. Prominelle reads the site and writes the first questions for you.",
      steps: [
        { when: "Step 1", title: "Enter your website", text: "Check what we understood about your business." },
        { when: "Step 2", title: "Wait a few minutes", text: "We ask the real AI apps what your buyers ask." },
        { when: "Step 3", title: "Start with the top fix", text: "Edit the draft so it sounds like you, then ship it." },
      ],
    },
    fit: {
      yes: ["You are the marketing team", "You want to know what to do, not only the score", "You can publish on your own site"],
      no: ["You have no website or offer yet", "You want guaranteed results", "You want an agency to take it off your hands"],
    },
    read: [
      { label: "Check if ChatGPT recommends you", href: "/blog/check-if-chatgpt-recommends-your-saas", desc: "Do it by hand first, for free" },
      { label: "Affordable AI visibility tools", href: "/blog/affordable-ai-visibility-tools", desc: "What a small budget buys" },
      { label: "What AI visibility tools cost", href: "/tools/ai-visibility-cost-calculator", desc: "A free calculator" },
    ],
    faq: [
      { q: "I'm not technical. Can I use it?", a: "Yes. You type your website address and read a list in plain words. Technical fixes come with a prompt or a note you can pass to whoever looks after your site." },
      { q: "How much time does it need?", a: "Plan about an hour a week for one fix. The checks and the first drafts happen without you. Reading, correcting and publishing the draft is your part." },
      { q: "Is it worth it before I have customers?", a: "Run the free scan, then decide. If people do not search for or compare what you sell yet, talking to customers is a better use of your money than any tracking tool, ours included." },
      { q: "Is Prominelle for entrepreneurs with more than one business?", a: `Yes, up to ${GROWTH.brands}. Growth is $${G} a month and tracks ${GROWTH.brands} brands with ${GROWTH.questions} questions shared between them. Each brand keeps its own answers and fixes.` },
    ],
    closing: "Find your first fix, free.",
  },

  /* ── Marketers ───────────────────────────────────────────────── */
  {
    slug: "marketers",
    name: "Marketers and marketing teams",
    group: "role",
    icon: "research",
    seo: {
      title: "AI Visibility Tool for Marketers & Marketing Teams | Prominelle",
      description: "Your AI search plan for the week, and a dated record of what each fix changed. Made for marketers and marketing teams who grow their own brand, not clients.",
    },
    h1: "This week's AI search plan. Then proof of what changed.",
    subtitle:
      "Prominelle is an AI visibility tool made for marketers and marketing teams who grow their own brand. It shows who AI picks over you, gives you one ranked list with drafts, and records what each fix changed.",
    hero: "competitors",
    questions: {
      title: "The questions you get in the Monday meeting.",
      sub: "Someone asked ChatGPT over the weekend and a rival came up. Here is how you answer.",
      items: [
        { kind: "Status", q: "Are we showing up in ChatGPT?", learn: "The share of answers that name you, for a fixed set of questions." },
        { kind: "Rivals", q: "Why them and not us?", learn: "The pages AI cited that mention them and leave you out." },
        { kind: "Plan", q: "What are we doing about it?", learn: "A ranked list of content, outreach and corrections." },
        { kind: "Result", q: "Did last month's work change anything?", learn: "A dated record per fix, including the ones that did nothing." },
      ],
    },
    rowsTitle: "Not another dashboard to explain.",
    rows: [
      {
        tag: "position",
        title: "Your brand against the field",
        text: "Track the rivals you care about on the same questions. When someone passes you, open the answer and see why.",
        visual: "card-ranking",
        spec: [
          ["Covers", `ChatGPT, Google AI Mode and Gemini, in any of ${COUNTRY_COUNT} countries.`],
          ["Share it", "Send a read-only report link. Your manager needs no account."],
        ],
      },
      {
        tag: "reporting",
        title: "One record for each piece of work",
        text: "See the questions, dates and counts before and after. You can defend the number, because anyone can open the answers.",
        visual: "card-trend",
        spec: [
          ["Export", "Questions and sources as CSV for your own slides."],
          ["Honest by default", "It says when there is too little data to call it."],
        ],
      },
    ],
    week: {
      title: "It fits the meeting you already have.",
      sub: "Content, PR and web fixes sit in one list, so you can hand each one to the right person.",
      steps: [
        { when: "Plan", title: "Choose the week's fix", text: "Pick from the top of the list. The reason is written down." },
        { when: "Make", title: "Edit and publish", text: "Start from the draft and add what only your team knows." },
        { when: "Report", title: "Share the change", text: "One link with the latest answers and your place in them." },
      ],
    },
    fit: {
      yes: ["You own content, growth or brand at one company", "You have to show what AI search work achieves", "Your team is small and moves fast"],
      no: ["Your team needs separate logins (each account has one today)", "You manage many client accounts", "You need daily data on hundreds of questions"],
    },
    read: [
      { label: "Track brand mentions in AI search", href: "/blog/track-brand-mentions-in-ai-search", desc: "What to track, and what to ignore" },
      { label: "How we measure", href: "/method", desc: "What each number means, with limits" },
      { label: "Compare the tools", href: "/compare", desc: "Including where others are better" },
    ],
    faq: [
      { q: "Can my whole marketing team use it?", a: "A small team can work from it, but each account has one login today. Most teams give it to one owner, who shares report links and hands out the drafts. Team seats are planned, not built." },
      { q: "Can I connect AI mentions to revenue?", a: "Not directly. Prominelle measures mentions, positions and cited pages. Visits and sales live in your analytics. We keep them apart, because one does not prove the other." },
      { q: "How is this different from my SEO tool?", a: "An SEO tool tells you where a page ranks. Prominelle reads the answer itself: who it recommends, what it says about you and which pages it used. Most teams keep both." },
      { q: "Is it for agencies?", a: "No. It has no client workspaces or white-label reports. It is made for people who market their own company." },
    ],
    closing: "Bring a real answer to Monday's meeting.",
  },

  /* ── SEO teams ───────────────────────────────────────────────── */
  {
    slug: "seo-teams",
    name: "SEO teams",
    group: "role",
    icon: "check",
    seo: {
      title: "AI Visibility Tool for SEO Marketers and Teams | Prominelle",
      description: "Made for in-house SEO marketers. See the pages AI cites, the lists that skip you and the crawlers you block, then turn GEO into a short list of fixes.",
    },
    h1: "You know rankings. Now see the answer.",
    subtitle:
      "Prominelle is an AI visibility tool made for in-house SEO marketers and teams. It adds the layer your rank tracker misses: who the AI answer names, which pages it cites, and what to change (GEO, or AEO if you prefer).",
    hero: "sources",
    questions: {
      title: "What a rank tracker can't tell you.",
      sub: "A page can rank and still be left out of the answer. These are the checks that explain the gap.",
      items: [
        { kind: "Citations", q: "Which URLs does AI cite for our topic?", learn: "Every cited page, grouped by site and type." },
        { kind: "Source gaps", q: "Which cited lists skip us?", learn: "Pages that name rivals but not you, ranked." },
        { kind: "Access", q: "Can AI crawlers read our site?", learn: "Which bots your robots.txt lets in or blocks." },
        { kind: "Content", q: "Which page should answer this question?", learn: "Improve a page you have, or write a new one." },
      ],
    },
    rowsTitle: "Your SEO skills, pointed at the answer.",
    rows: [
      {
        tag: "source gaps",
        title: "Link building, with a clearer target",
        text: "Work on the pages AI already reads for your buyer questions. Prominelle ranks the gaps and drafts the first message.",
        visual: "card-reads",
        spec: [
          ["Ranked by", "Questions affected, evidence, reach and effort."],
          ["Kept clean", "No paid links, link swaps or fake reviews."],
        ],
      },
      {
        tag: "access",
        title: "Rule out the technical causes first",
        text: "If a search bot is blocked, no article will help. Check crawlers, robots.txt, llms.txt and schema before you write.",
        visual: "card-site",
        spec: [
          ["Free checks", "The crawler, robots.txt, llms.txt and schema tools need no account."],
          ["Our view", "llms.txt and schema are good hygiene, not proven ways to get cited."],
        ],
      },
    ],
    week: {
      title: "Add it to your sprint, not on top of it.",
      sub: "Most fixes are work you already know: a better page, a cleaner fact, a mention on the right site.",
      steps: [
        { when: "Audit", title: "Clear the blockers", text: "Crawler access, wrong facts and pages AI can't read." },
        { when: "Build", title: "Answer one lost question", text: "One strong page for a buyer question, not ten thin ones." },
        { when: "Measure", title: "Compare the same questions", text: "Keep the set fixed, so the change means something." },
      ],
    },
    fit: {
      yes: ["You do SEO for your own company", "You want sources and full answers, not only a score", "You want fixes drafted for your CMS or repo"],
      no: ["You want keyword volumes, backlinks and rank tracking in one suite", "You need an open data API (we have MCP and CSV export)", "You need AI Overviews, Perplexity or Copilot tracked"],
    },
    read: [
      { label: "See which websites ChatGPT cites", href: "/blog/see-which-websites-chatgpt-cites", desc: "By hand and with a tool" },
      { label: "AI crawler check", href: "/tools/ai-crawler-check", desc: "Free, no account" },
      { label: "ChatGPT rank tracker", href: "/chatgpt-rank-tracker", desc: "What a “rank” means in an answer" },
    ],
    faq: [
      { q: "Does Prominelle replace Semrush or Ahrefs?", a: "No. It does not do keyword research, backlinks or Google rankings. Use it next to your SEO suite, for the answers in ChatGPT, Google AI Mode and Gemini." },
      { q: "Is GEO different from SEO?", a: "They overlap a lot. Clear pages, open crawlers and mentions on trusted sites help both. What differs is the result you measure: a place in a list of links, or a name inside an answer." },
      { q: "How stable are the results?", a: "AI answers change between runs, so one answer proves little. Use a fixed set of questions and look at the share of answers over several checks. Our method page explains the limits." },
      { q: "Can I use it inside my own AI tools?", a: "Yes. Connect Claude, ChatGPT, Cursor or another MCP app and ask about your answers, sources and next fixes." },
    ],
    closing: "See the pages behind the answer.",
  },
];

export const getAudience = (slug: string) => AUDIENCES.find((a) => a.slug === slug);
