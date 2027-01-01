/* Our own additions to the ChatGPT Shortlists, apart from ChatGPT's words:
   published prices we read on the companies' own pages, answers to the ways
   people word the search, and the next page worth reading.

   Prices: read on December 31, 2026 (some again on January 1, 2027), in a browser, US prices where a site
   changes them by country. A tool is left out when its page showed no price
   we could read; never fill one in from memory. `from` is the short form used
   in the top answer. */

export interface PriceRow {
  label: string;
  from?: string;
  value: string;
  url: string;
}

export const PRICES_CHECKED = "2026-12-31";

/** `checked` is set when a list was read again later than PRICES_CHECKED. */
export const PRICES: Record<string, { checked?: string; text: string; rows: PriceRow[] }> = {
  "best-crm-for-startups": {
    text: "The lowest published prices, before tax. Some need yearly billing.",
    rows: [
      { label: "HubSpot", from: "free, then $20 a seat", value: "Free for up to 2 users. Starter is $20 a seat a month, and new customers may see a lower first price", url: "https://www.hubspot.com/pricing/crm" },
      { label: "Attio", from: "free, then $40 a month", value: "Free for up to 3 seats. Plus is $40 a month with 1 seat, then $35 for each extra seat, billed yearly", url: "https://attio.com/pricing" },
      { label: "Pipedrive", from: "$14 a seat", value: "From $14 a seat a month, billed yearly", url: "https://www.pipedrive.com/en/pricing" },
      { label: "Zoho CRM", from: "free, then $14 a user", value: "Free for 3 users. Standard is $14 a user a month", url: "https://www.zoho.com/crm/zohocrm-pricing.html" },
      { label: "Salesforce", from: "free, then $25 a user", value: "Free Suite is $0. Starter Suite is $25 a user a month, Pro Suite is $100", url: "https://www.salesforce.com/sales/pricing/" },
      { label: "Close", from: "$9 for one person", value: "$9 a month for one person. Teams start at $35 a user a month, billed yearly", url: "https://www.close.com/pricing" },
    ],
  },
  "best-help-desk-software-for-saas": {
    text: "The lowest published prices, before tax. Watch the AI fees: several tools charge again for every question AI solves.",
    rows: [
      { label: "Intercom", from: "$29 a seat", value: "Essential is $29 a seat a month, billed yearly, plus $0.99 for each result from its AI agent", url: "https://www.intercom.com/pricing" },
      { label: "Help Scout", from: "$25 a user", value: "Standard is $25 a user a month, billed yearly. AI answers are an add-on at $0.75 each", url: "https://www.helpscout.com/pricing/" },
      { label: "Freshdesk", from: "$19 an agent", value: "From $19 an agent a month, billed yearly", url: "https://www.freshworks.com/freshdesk/pricing/" },
      { label: "Zendesk", from: "$19 an agent", value: "Support Team is $19 an agent a month. Suite Team, with AI agents, is $55. Both billed yearly", url: "https://www.zendesk.com/pricing/" },
      { label: "Crisp", from: "free, then $45 a month", value: "Free with 2 seats. Mini is $45 a month for the whole workspace", url: "https://crisp.chat/en/pricing/" },
      { label: "Plain", from: "$45 a user", value: "Foundation is $45 a user a month, billed yearly", url: "https://www.plain.com/pricing" },
      { label: "HubSpot Service Hub", from: "free, then $20 a seat", value: "Free tools, then Starter at $20 a seat a month. New customers may see a lower first price", url: "https://www.hubspot.com/pricing/service" },
    ],
  },
  "best-product-analytics-tools-for-saas": {
    text: "These tools charge by how much your product is used, so compare them on your own event count.",
    rows: [
      { label: "Amplitude", from: "free up to 2 million events", value: "Free for 2 million events and 10,000 session replays a month", url: "https://amplitude.com/pricing" },
      { label: "Mixpanel", from: "free up to 1 million events", value: "Free for 1 million events a month. Growth is $75 a month at 3 million events, billed yearly", url: "https://mixpanel.com/pricing/" },
      { label: "PostHog", from: "free up to 1 million events", value: "First 1 million events a month are free. After that, from $0.00005 each without user profiles", url: "https://posthog.com/pricing" },
      { label: "Pendo", value: "No public price. You ask for a quote", url: "https://www.pendo.io/pricing/" },
    ],
  },
  "best-email-marketing-software-for-saas": {
    text: "Most of these charge by the number of contacts, so check the price at the size you expect in a year.",
    rows: [
      { label: "Customer.io", from: "free to start", value: "Flex is free to start with 250 active profiles, then you pay as you go. The next plan starts at $1,000 a month, billed yearly", url: "https://customer.io/pricing" },
      { label: "Loops", from: "free, then $49 a month", value: "Free plan. Then $49 a month for up to 5,000 contacts, $99 for 10,000 and $249 for 50,000", url: "https://loops.so/pricing" },
      { label: "ActiveCampaign", from: "$15 a month", value: "From $15 a month for 1,000 contacts, billed yearly", url: "https://www.activecampaign.com/pricing" },
      { label: "Userlist", from: "$149 a month", value: "Basic is $149 a month, plus $10 for each extra 1,000 users", url: "https://userlist.com/pricing/" },
    ],
  },
  "best-user-onboarding-software-for-saas": {
    text: "These tools charge by monthly active users. The prices are the starting point, not what a large product pays.",
    rows: [
      { label: "Userpilot", from: "$299 a month", value: "Starter is $299 a month, billed yearly", url: "https://userpilot.com/pricing/" },
      { label: "Appcues", from: "$9,000 a year", value: "Grow starts at $9,000 a year", url: "https://www.appcues.com/pricing" },
      { label: "Userflow", from: "$240 a month", value: "Essentials is $240 a month, billed yearly", url: "https://www.userflow.com/pricing" },
      { label: "Chameleon", from: "$750 a month", value: "Pro starts at $750 a month", url: "https://www.chameleon.io/plans" },
      { label: "UserGuiding", from: "$249 a month", value: "Starter is from $249 a month for 2,000 monthly active users, billed yearly", url: "https://userguiding.com/pricing" },
      { label: "Pendo", value: "No public price. You ask for a quote", url: "https://www.pendo.io/pricing/" },
    ],
  },
  "best-feature-request-tools": {
    text: "The lowest published prices for the tools built for feature requests.",
    rows: [
      { label: "Canny", from: "free, then $79 a month", value: "Free for 25 tracked users. Pro starts at $79 a month, billed yearly", url: "https://canny.io/pricing" },
      { label: "Featurebase", from: "free, then $29 a seat", value: "Free with 1 seat. Growth is $29 a seat a month, billed yearly", url: "https://www.featurebase.app/pricing" },
      { label: "Frill", from: "$25 a month", value: "Startup is $25 a month for 50 ideas. Business is $49 with no limit on ideas", url: "https://frill.co/pricing" },
      { label: "Productboard", value: "Its price page showed no prices, only a demo request", url: "https://www.productboard.com/pricing/" },
      { label: "Pendo", value: "No public price. You ask for a quote", url: "https://www.pendo.io/pricing/" },
    ],
  },
  "best-affiliate-software-for-saas": {
    checked: "2027-01-01",
    text: "The price usually depends on how much your affiliates sell each month, so check that limit as well as the fee.",
    rows: [
      { label: "Rewardful", from: "$49 a month", value: "$49 a month for up to $7,500 of affiliate sales a month. No fee on each sale", url: "https://www.rewardful.com/pricing" },
      { label: "FirstPromoter", from: "$49 a month", value: "$49 a month for up to $5,000 of affiliate sales a month", url: "https://firstpromoter.com/pricing" },
      { label: "Tolt", from: "$99 a month", value: "$99 a month for up to $20,000 of partner sales a month", url: "https://tolt.com/pricing" },
      { label: "Reditus", from: "$99 a month", value: "Growth is $99 a month billed yearly, or $149 month to month", url: "https://www.getreditus.com/pricing" },
      { label: "Tapfiliate", from: "$83 a month", value: "$83 a month billed yearly, for up to $25,000 of affiliate sales a month", url: "https://tapfiliate.com/pricing/" },
      { label: "impact.com", from: "$30 a month + 2.5%", value: "Starter is $30 a month plus 2.5% of revenue. Essentials is $500 a month", url: "https://impact.com/pricing/" },
      { label: "PartnerStack", value: "No public price. You book a demo", url: "https://partnerstack.com/pricing" },
    ],
  },
  "best-seo-tools-for-saas": {
    text: "The lowest paid plan of each tool. Google Search Console is free and is the first one to set up.",
    rows: [
      { label: "Ahrefs", from: "$129 a month", value: "Lite is $129 a month for 1 user", url: "https://ahrefs.com/pricing" },
      { label: "Semrush", from: "$139 a month", value: "$139 a month for SEO only, or $117.33 billed yearly. SEO with AI search starts at $199", url: "https://www.semrush.com/pricing/" },
      { label: "Google Search Console", from: "free", value: "Free", url: "https://search.google.com/search-console/about" },
      { label: "Clearscope", from: "$129 a month", value: "Essentials is $129 a month", url: "https://www.clearscope.io/pricing" },
      { label: "SE Ranking", from: "$129 a month", value: "Core is $129 a month, or $103.20 billed yearly", url: "https://seranking.com/subscription.html" },
    ],
  },
  "best-ai-coding-tools": {
    checked: "2027-01-01",
    text: "The lowest paid plan for one person. Each plan has a usage limit, so heavy use costs more. We left out Cursor: when we opened its price page, it sent us to Grok’s.",
    rows: [
      { label: "Claude Code", from: "$20 a month", value: "Part of Claude Pro: $20 a month, or $17 billed yearly. Not in the free plan", url: "https://claude.com/pricing" },
      { label: "OpenAI Codex", from: "free with limits, then $20 a month", value: "Small tasks on ChatGPT Free. Plus is $20 a month, Pro starts at $100", url: "https://learn.chatgpt.com/docs/pricing" },
      { label: "GitHub Copilot", from: "$10 a month", value: "Pro is $10 a month. Business is $19 a seat", url: "https://docs.github.com/en/copilot/get-started/plans" },
      { label: "Replit", from: "$20 a month", value: "Core is $20 a month, or $18 billed yearly", url: "https://replit.com/pricing" },
      { label: "Lovable", from: "$25 a month", value: "Pro is $25 a month with 100 credits", url: "https://lovable.dev/pricing" },
      { label: "Windsurf", value: "Its price page now opens Devin’s, where Teams is $80 a month", url: "https://devin.ai/pricing" },
    ],
  },
  "best-ai-note-taker-for-meetings": {
    text: "All four have a free plan. The limits are what differ.",
    rows: [
      { label: "Fathom", from: "free, then $15 a user", value: "Free with unlimited recordings. Team is $15 a user a month, for at least 2 users", url: "https://www.fathom.ai/pricing" },
      { label: "Granola", from: "free, then $14 a user", value: "Free with limited meeting history. Business is $14 a user a month", url: "https://www.granola.ai/pricing" },
      { label: "Otter.ai", from: "free, then $8.33 a user", value: "Free for 300 minutes a month. Pro is $8.33 a user a month, billed yearly", url: "https://otter.ai/pricing" },
      { label: "Fireflies.ai", from: "free, then $10 a seat", value: "Free with limited AI summaries. Pro is $10 a seat a month billed yearly, or $18 monthly", url: "https://fireflies.ai/pricing" },
    ],
  },
  "best-ai-customer-support-software": {
    checked: "2027-01-01",
    text: "Look at two prices: the seat for each person on your team, and the fee each time AI solves a question.",
    rows: [
      { label: "Intercom", from: "$29 a seat + $0.99 per AI result", value: "$0.99 for each result from its AI agent, plus seats from $29 a month billed yearly. New customers were offered $19 on January 1", url: "https://www.intercom.com/pricing" },
      { label: "Zendesk", from: "$55 an agent", value: "Suite Team, with AI agents, is $55 an agent a month, billed yearly", url: "https://www.zendesk.com/pricing/" },
      { label: "Freshdesk", from: "$19 an agent", value: "From $19 an agent a month, billed yearly. Extra AI sessions are $49 for 100", url: "https://www.freshworks.com/freshdesk/pricing/" },
      { label: "Tidio", from: "$33 a month", value: "Starter AI is $33 a month billed yearly, for 50 conversations a month", url: "https://www.tidio.com/pricing/" },
      { label: "Gorgias", value: "Charges by ticket, not by agent, plus a fee when AI solves one. Its page showed two different price sets, so ask for the current one", url: "https://www.gorgias.com/pricing" },
      { label: "HubSpot Service Hub", from: "free, then $20 a seat", value: "Free tools, then Starter at $20 a seat a month. New customers may see a lower first price", url: "https://www.hubspot.com/pricing/service" },
    ],
  },
  "best-ai-website-builder": {
    text: "The lowest published US prices. Check the renewal price as well as the first one.",
    rows: [
      { label: "Squarespace", from: "$12 a month", value: "Basic is $12 a month on the yearly price, or $19 monthly", url: "https://www.squarespace.com/pricing" },
      { label: "Hostinger", from: "$1.99 a month at first", value: "$1.99 a month if you pay for 48 months. It renews at $10.99", url: "https://www.hostinger.com/website-builder" },
      { label: "Shopify", from: "$19 a month", value: "Basic is $19 a month billed yearly, or $25 monthly", url: "https://www.shopify.com/pricing" },
      { label: "Durable", from: "free, then $22 a month", value: "Free plan. Launch is $22 a month on the yearly price, or $25 monthly", url: "https://durable.com/pricing" },
      { label: "Wix", value: "Has a free plan. Paid prices change by country, so check them on its page", url: "https://www.wix.com/plans" },
    ],
  },
  "best-project-management-software-for-small-teams": {
    checked: "2027-01-01",
    text: "The last figure is our own math for a team of 5 on the lowest paid plan.",
    rows: [
      { label: "ClickUp", from: "free, then $9 a user", value: "Free plan. Core is $9 a user a month billed yearly, or $12 monthly. 5 people: $45 a month", url: "https://clickup.com/pricing" },
      { label: "Asana", from: "free, then $10.99 a user", value: "Free for 1 or 2 people. Starter is $10.99 a user a month billed yearly, or $13.49 monthly. 5 people: $54.95 a month", url: "https://asana.com/pricing" },
      { label: "monday.com", from: "$9 a seat", value: "Basic is $9 a seat a month, billed yearly. 5 people: $45 a month", url: "https://monday.com/pricing" },
      { label: "Trello", from: "free, then $5 a user", value: "Free for up to 10 people. Standard is $5 a user a month billed yearly, or $6 monthly. 5 people: $25 a month", url: "https://trello.com/pricing" },
      { label: "Basecamp", from: "free, then $29 a month flat", value: "Free for 1 project. Freelancer is $29 a month for up to 5 users and 3 projects. Pro is $79 for up to 10 users. 5 people: $29 a month", url: "https://basecamp.com/pricing" },
      { label: "Zoho Projects", from: "free, then $3 a user", value: "Free for up to 5 users. Premium is $3 a user a month, billed yearly. 5 people: $15 a month", url: "https://www.zoho.com/projects/zohoprojects-pricing.html" },
    ],
  },
  "best-ecommerce-platform-for-small-business": {
    text: "The lowest published US prices for a store. Card fees are extra on all of them.",
    rows: [
      { label: "Shopify", from: "$19 a month", value: "Basic is $19 a month billed yearly, or $25 monthly", url: "https://www.shopify.com/pricing" },
      { label: "WooCommerce", from: "free, plus hosting", value: "The software is free. It says hosting costs most stores $25 to $350 a month", url: "https://woocommerce.com/pricing/" },
      { label: "Squarespace", from: "$12 a month", value: "Basic is $12 a month on the yearly price, or $19 monthly", url: "https://www.squarespace.com/pricing" },
      { label: "Square Online", from: "free, then $49 a month", value: "Free plan. The next plan is $49 a month for each location", url: "https://squareup.com/us/en/online-store/plans" },
      { label: "BigCommerce", from: "$39 a month", value: "Core is $39 a month, on sale at $19.50 when we looked. For up to $30,000 of sales a year", url: "https://www.bigcommerce.com/pricing/" },
      { label: "Wix", value: "Paid prices change by country, so check them on its page", url: "https://www.wix.com/plans" },
    ],
  },
};

/** The short form for the top answer on lists whose prices live in guides.ts. */
export const FROM: Record<string, { checked: string; prices: Record<string, string> }> = {
  "best-subscription-billing-software-for-saas": {
    checked: "2027-01-01",
    prices: { "Stripe Billing": "0.7% of billing", Chargebee: "0.80% of invoicing", Paddle: "5% + 50¢ a sale with tax handled", Maxio: "$599 a month", Recurly: "$249 a month + 0.9%" },
  },
  "best-ai-visibility-tools-for-saas": {
    checked: "2026-12-30",
    prices: { "Peec AI": "$95 a month", "Scrunch AI": "$250", "Otterly.AI": "$29", "Semrush AI Visibility Toolkit": "$99", "Ahrefs Brand Radar": "$50", AthenaHQ: "$295" },
  },
  "best-merchant-of-record-for-saas": {
    checked: "2027-01-01",
    prices: { Paddle: "5% + 50¢", "Stripe Managed Payments": "3.5% plus Stripe’s normal fees", Creem: "3.9% + 40¢", "Dodo Payments": "4% + 40¢", Polar: "5% + 50¢" },
  },
};

/** Answers in our own words to the ways people ask. Shown as ours. */
export const OWN_FAQ: Record<string, { q: string; a: string }[]> = {
  "best-subscription-billing-software-for-saas": [
    { q: "What is the best subscription billing platform for a small SaaS?", a: "Start with Stripe Billing if you already take payments with Stripe: 0.7% of billing and no monthly fee. Choose Paddle if you sell to many countries and don’t want to handle sales tax and VAT yourself. It costs more, 5% + 50¢ a sale, because it takes over that work." },
    { q: "Which subscription billing tool is cheapest?", a: "At $10,000 of billing a month, Stripe Billing is $70, Chargebee $80 and Recurly $249. At $100,000, Maxio ($599) and Stripe’s monthly plan ($620) cost less than Chargebee ($749). Orb lists a lower rate, about 0.60%, but also charges for usage events. Card processing is not in these numbers." },
    { q: "Do I need billing software if I already use Stripe?", a: "Stripe Billing is Stripe’s own subscription tool, so a simple plan needs nothing else. Compare it with Chargebee or Maxio when your plans or your finance team’s needs get complex." },
  ],
  "best-project-management-software-for-small-teams": [
    { q: "Which project management software is easiest for a small team to adopt?", a: "Trello. It is one board with cards you move, so there is little to teach. It is free for up to 10 people. Pick Asana instead if your work has deadlines that depend on each other." },
    { q: "What is the cheapest project management tool for 5 people?", a: "Zoho Projects and Trello are free for 5 people. If you need a paid plan, Zoho Projects is $15 a month and Trello is $25, both billed yearly. Basecamp is a flat $29 for up to 5 users." },
  ],
  "best-ai-coding-tools": [
    { q: "Which AI is best for coding?", a: "Start with Cursor if you want to stay in a code editor, or Claude Code if you want an agent to work through a large codebase. Cursor came first in four of the five ChatGPT answers we saved, and Claude Code came second in all five. For a first app without setup, use Replit." },
    { q: "What are the most popular AI coding tools?", a: "We can’t count users, only who ChatGPT names. Six tools were in all five answers: Cursor, Claude Code, OpenAI Codex, GitHub Copilot, Replit and Windsurf. v0 was in three. Lovable, Devin, Gemini Code Assist and Amazon Q Developer were in one each." },
    { q: "What is the best AI for coding on a small budget?", a: "GitHub Copilot Pro is the lowest paid price here at $10 a month. If you already pay $20 for ChatGPT Plus or Claude Pro, you have Codex or Claude Code in that plan, so try it before you buy another tool." },
    { q: "Can an AI coding tool work on my SEO and AI visibility too?", a: "Yes, if you give it the right data. Claude Code and Codex can connect to outside tools through MCP, so the agent can read which buyer questions miss your product and edit the page for you." },
  ],
  "best-ai-customer-support-software": [
    { q: "What is the best AI customer service platform for a mid-market company?", a: "Shortlist Zendesk and Intercom. Zendesk fits a team that needs tickets, chat, phone and reports in one place. Intercom fits when you want AI to close most questions alone. Work out the AI fee first: 5,000 solved questions at $0.99 is $4,950 a month." },
    { q: "What is an affordable AI customer support tool?", a: "For a small website, Tidio starts at $33 a month billed yearly, with 50 conversations. Freshdesk starts at $19 an agent, but extra AI sessions cost $49 for 100. Count your monthly questions first: a fee for every AI answer can pass the seat price quickly." },
  ],
  "best-merchant-of-record-for-saas": [
    { q: "Which merchant of record can I use if my company is in India or Pakistan?", a: "On January 1, 2027, Creem and Polar listed both countries for sellers. Dodo Payments listed India but not Pakistan. Stripe Managed Payments listed neither. We found no public country list for Paddle, so ask before you build. Check the payout rules for your bank too." },
    { q: "What is the best merchant of record for B2B software?", a: "Paddle for most small B2B SaaS, because the price is public and there is no monthly fee. Look at Cleverbridge or FastSpring when customers need invoices, renewals and contracts. Both give a custom quote." },
  ],
  "best-affiliate-software-for-saas": [
    { q: "Which affiliate software is best for a B2B SaaS?", a: "Rewardful or FirstPromoter for a first program: both start at $49 a month. Look at PartnerStack or Reditus when you need help finding partners, not only tracking them." },
    { q: "What does affiliate software cost for a SaaS?", a: "$49 to $99 a month for a small program. Read the sales limit: $49 covers $7,500 of affiliate sales a month at Rewardful and $5,000 at FirstPromoter, while Tolt’s $99 covers $20,000." },
  ],
};

/** The next pages worth reading, by list. Only pages that help this reader. */
export const NEXT: Record<string, [href: string, label: string][]> = {
  "best-subscription-billing-software-for-saas": [
    ["/shortlists/best-merchant-of-record-for-saas", "Want tax handled for you? Compare merchants of record"],
    ["/shortlists/best-product-analytics-tools-for-saas", "Product analytics tools for SaaS"],
  ],
  "best-merchant-of-record-for-saas": [
    ["/shortlists/best-subscription-billing-software-for-saas", "Happy to handle tax yourself? Compare subscription billing software"],
    ["/shortlists/best-affiliate-software-for-saas", "Affiliate software that works with your payments"],
  ],
  "best-ai-visibility-tools-for-saas": [
    ["/tools/ai-visibility-cost-calculator", "See what each tool costs for your number of questions"],
    ["/blog/profound-pricing", "What Profound really costs"],
    ["/blog/ai-visibility-tools-for-small-businesses", "Tools that fit a small business"],
    ["/compare/chatgpt-business-hub", "ChatGPT’s own Business Hub or a tracking tool?"],
    ["/blog/scrunch-alternatives", "Scrunch alternatives"],
    ["/compare/athenahq", "AthenaHQ or Prominelle?"],
  ],
  "best-seo-tools-for-saas": [
    ["/blog/semrush-ai-toolkit-alternatives", "Semrush AI Toolkit alternatives"],
    ["/blog/ahrefs-brand-radar-alternatives", "Ahrefs Brand Radar alternatives"],
    ["/chatgpt-rank-tracker", "Track your place in ChatGPT, not only Google"],
    ["/tools/claude-seo-skill", "A free SEO skill for Claude"],
    ["/shortlists/best-ai-visibility-tools-for-saas", "AI visibility tools for SaaS"],
  ],
  "best-ai-coding-tools": [
    ["/product/mcp", "Let your coding agent fix what AI gets wrong about you"],
    ["/tools/claude-seo-skill", "A free SEO skill for Claude Code"],
    ["/shortlists/best-product-analytics-tools-for-saas", "Product analytics tools for what you build"],
  ],
  "best-ai-customer-support-software": [
    ["/shortlists/best-help-desk-software-for-saas", "Help desk software for SaaS startups"],
    ["/shortlists/best-feature-request-tools", "Turn support questions into a feature list"],
    ["/shortlists/best-crm-for-startups", "CRMs for startups"],
  ],
  "best-help-desk-software-for-saas": [
    ["/shortlists/best-ai-customer-support-software", "AI customer support software"],
    ["/shortlists/best-feature-request-tools", "Feature request and feedback tools"],
    ["/shortlists/best-user-onboarding-software-for-saas", "Fewer tickets with better onboarding"],
  ],
  "best-project-management-software-for-small-teams": [
    ["/shortlists/best-ai-note-taker-for-meetings", "AI note takers that turn meetings into tasks"],
    ["/shortlists/best-feature-request-tools", "Collect feature requests in one place"],
    ["/shortlists/best-crm-for-startups", "CRMs for startups"],
  ],
  "best-affiliate-software-for-saas": [
    ["/shortlists/best-subscription-billing-software-for-saas", "Subscription billing software, with prices"],
    ["/shortlists/best-email-marketing-software-for-saas", "Email marketing software for SaaS"],
    ["/blog/get-on-the-pages-ai-cites", "Get on the pages AI reads"],
  ],
  "best-ai-website-builder": [
    ["/shortlists/best-ecommerce-platform-for-small-business", "Ecommerce platforms for small business"],
    ["/blog/claim-your-business-on-chatgpt", "Claim your business on ChatGPT"],
    ["/blog/ai-visibility-tools-for-small-businesses", "Check if AI recommends your small business"],
  ],
  "best-ecommerce-platform-for-small-business": [
    ["/shortlists/best-ai-website-builder", "AI website builders for small business"],
    ["/blog/claim-your-business-on-chatgpt", "Claim your business on ChatGPT"],
    ["/for/online-brands", "Get your online brand named by AI"],
  ],
  "best-crm-for-startups": [
    ["/shortlists/best-email-marketing-software-for-saas", "Email marketing software for SaaS"],
    ["/shortlists/best-project-management-software-for-small-teams", "Project management for small teams"],
    ["/compare/hubspot-aeo", "Already on HubSpot? Look at its AI search tool"],
  ],
  "best-product-analytics-tools-for-saas": [
    ["/shortlists/best-user-onboarding-software-for-saas", "User onboarding software"],
    ["/shortlists/best-feature-request-tools", "Feature request and feedback tools"],
    ["/shortlists/best-subscription-billing-software-for-saas", "Subscription billing software, with prices"],
  ],
  "best-email-marketing-software-for-saas": [
    ["/shortlists/best-crm-for-startups", "CRMs for startups"],
    ["/shortlists/best-user-onboarding-software-for-saas", "User onboarding software"],
    ["/shortlists/best-affiliate-software-for-saas", "Affiliate software for SaaS"],
  ],
  "best-user-onboarding-software-for-saas": [
    ["/shortlists/best-product-analytics-tools-for-saas", "Product analytics tools"],
    ["/shortlists/best-feature-request-tools", "Feature request and feedback tools"],
    ["/shortlists/best-help-desk-software-for-saas", "Help desk software for SaaS startups"],
  ],
  "best-feature-request-tools": [
    ["/shortlists/best-project-management-software-for-small-teams", "Project management for small teams"],
    ["/shortlists/best-user-onboarding-software-for-saas", "User onboarding software"],
    ["/shortlists/best-help-desk-software-for-saas", "Help desk software for SaaS startups"],
  ],
  "best-ai-note-taker-for-meetings": [
    ["/shortlists/best-project-management-software-for-small-teams", "Project management for small teams"],
    ["/shortlists/best-crm-for-startups", "CRMs that can store your call notes"],
    ["/shortlists/best-ai-coding-tools", "AI coding tools"],
  ],
};
