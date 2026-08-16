import type { ScanData } from "./store";

/* Kept in lib/ rather than colocated with the demo route so both the demo
   page and the landing page's sample panel can read the same fixture.

   Every field here must be reproducible by the real pipeline:

   · four questions — three unbranded, one branded — matching what
     lib/prompts.ts now generates, including the wording.
   · `score` is computed from the three UNBRANDED answers only, the same
     rule app/api/scan/route.ts applies. Acme is named in one of them, at
     position 4, which is why it lands mid-band rather than at zero — a
     small brand surfacing on a feature query but missing the broad ones is
     the most representative shape this report has to explain.
   · `brandPresent` is true only for the brand's own domain (see
     buildSourceList in lib/citations.ts) — an earlier version of this
     fixture marked trustpilot.com as present, which production can never
     produce. */
export const DEMO_SCAN: ScanData & { id: string } = {
  id: "demo",
  domain: "acmeemail.com",
  brandName: "Acme Email",
  category: "email marketing",
  competitors: ["Mailchimp", "Klaviyo", "ConvertKit", "ActiveCampaign"],
  score: 48,
  competitorScores: {
    Mailchimp: 63,
    ActiveCampaign: 63,
    Klaviyo: 61,
    ConvertKit: 37,
  },
  rank: 4,
  totalInCategory: 5,
  sourceList: [
    { domain: "g2.com", urls: ["https://g2.com/categories/email-marketing"], titles: ["Best Email Marketing Software in 2026"], citationCount: 6, brandPresent: false },
    { domain: "pcmag.com", urls: ["https://pcmag.com/picks/best-email-marketing"], titles: ["The Best Email Marketing Services"], citationCount: 5, brandPresent: false },
    { domain: "hubspot.com", urls: ["https://hubspot.com/blog/email-marketing-tools"], titles: ["Top Email Marketing Tools"], citationCount: 4, brandPresent: false },
    { domain: "mailchimp.com", urls: ["https://mailchimp.com"], titles: ["Mailchimp — Marketing Platform"], citationCount: 4, brandPresent: false },
    { domain: "zapier.com", urls: ["https://zapier.com/blog/best-email-marketing"], titles: ["The 8 Best Email Marketing Apps"], citationCount: 3, brandPresent: false },
    { domain: "techradar.com", urls: ["https://techradar.com/best/email-marketing"], titles: ["Best Email Marketing Software"], citationCount: 3, brandPresent: false },
    { domain: "capterra.com", urls: ["https://capterra.com/email-marketing"], titles: ["Email Marketing Software Reviews"], citationCount: 2, brandPresent: false },
    { domain: "reddit.com", urls: ["https://reddit.com/r/emailmarketing"], titles: ["r/emailmarketing"], citationCount: 2, brandPresent: false },
    { domain: "trustpilot.com", urls: ["https://trustpilot.com/categories/email"], titles: ["Email Marketing Reviews"], citationCount: 2, brandPresent: false },
    { domain: "getresponse.com", urls: ["https://getresponse.com"], titles: ["GetResponse"], citationCount: 1, brandPresent: false },
    { domain: "convertkit.com", urls: ["https://convertkit.com"], titles: ["Kit (formerly ConvertKit)"], citationCount: 1, brandPresent: false },
    { domain: "acmeemail.com", urls: ["https://acmeemail.com"], titles: ["Acme Email"], citationCount: 1, brandPresent: true },
  ],
  gaps: [
    { domain: "g2.com", urls: ["https://g2.com/categories/email-marketing"], titles: ["Best Email Marketing Software in 2026"], citationCount: 6, brandPresent: false },
    { domain: "pcmag.com", urls: ["https://pcmag.com/picks/best-email-marketing"], titles: ["The Best Email Marketing Services"], citationCount: 5, brandPresent: false },
    { domain: "hubspot.com", urls: ["https://hubspot.com/blog/email-marketing-tools"], titles: ["Top Email Marketing Tools"], citationCount: 4, brandPresent: false },
    { domain: "zapier.com", urls: ["https://zapier.com/blog/best-email-marketing"], titles: ["The 8 Best Email Marketing Apps"], citationCount: 3, brandPresent: false },
    { domain: "techradar.com", urls: ["https://techradar.com/best/email-marketing"], titles: ["Best Email Marketing Software"], citationCount: 3, brandPresent: false },
    { domain: "capterra.com", urls: ["https://capterra.com/email-marketing"], titles: ["Email Marketing Software Reviews"], citationCount: 2, brandPresent: false },
    { domain: "reddit.com", urls: ["https://reddit.com/r/emailmarketing"], titles: ["r/emailmarketing"], citationCount: 2, brandPresent: false },
    { domain: "trustpilot.com", urls: ["https://trustpilot.com/categories/email"], titles: ["Email Marketing Reviews"], citationCount: 2, brandPresent: false },
  ],
  fanOutQueries: [
    "Best email marketing tools 2026",
    "What is the best email marketing tool for small businesses?",
    "Which email marketing tools are best for email automation?",
    "What do you know about Acme Email? Who would you recommend it to for email marketing, and what are the alternatives?",
  ],
  questions: [
    {
      /* 1 · broad — keyword-shaped, and the answer the competitor set is
         harvested from */
      question: "Best email marketing tools 2026",
      type: "category",
      text: "The best email marketing tools in 2026 include Mailchimp (best overall), Klaviyo (best for e-commerce), ConvertKit (best for creators), ActiveCampaign (best automation), and Brevo (best value).",
      citations: [
        { url: "https://g2.com/categories/email-marketing", title: "Best Email Marketing Software in 2026", domain: "g2.com" },
        { url: "https://pcmag.com/picks/best-email-marketing", title: "The Best Email Marketing Services", domain: "pcmag.com" },
        { url: "https://zapier.com/blog/best-email-marketing", title: "The 8 Best Email Marketing Apps", domain: "zapier.com" },
      ],
      mentioned: false,
      position: null,
      latencyMs: 3200,
    },
    {
      /* 2 · use-case — the audience modifier, read off the brand's own site */
      question: "What is the best email marketing tool for small businesses?",
      type: "category",
      text: "For small businesses, Mailchimp remains the top choice thanks to its free tier and short learning curve. Brevo offers the best pricing at scale, and ConvertKit suits content-led teams.",
      citations: [
        { url: "https://hubspot.com/blog/email-marketing-tools", title: "Top Email Marketing Tools", domain: "hubspot.com" },
        { url: "https://techradar.com/best/email-marketing", title: "Best Email Marketing Software", domain: "techradar.com" },
      ],
      mentioned: false,
      position: null,
      latencyMs: 2800,
    },
    {
      /* 3 · feature — the product's own capability wording, and the one
         query where a smaller brand actually surfaces */
      question: "Which email marketing tools are best for email automation?",
      type: "category",
      text: "For automation depth, the usual shortlist is:\n1. ActiveCampaign\n2. Klaviyo\n3. Mailchimp\n4. Acme Email\n5. Brevo\nActiveCampaign leads on branching logic, while Acme Email covers the basics at a lower price point.",
      citations: [
        { url: "https://g2.com/categories/email-marketing", title: "Best Email Marketing Software in 2026", domain: "g2.com" },
        { url: "https://capterra.com/email-marketing", title: "Email Marketing Software Reviews", domain: "capterra.com" },
        { url: "https://reddit.com/r/emailmarketing", title: "r/emailmarketing", domain: "reddit.com" },
      ],
      mentioned: true,
      position: 4,
      latencyMs: 2900,
    },
    {
      /* 4 · branded — evidence, not measurement: the brand name is in the
         question, so a mention here proves recall rather than visibility */
      question: "What do you know about Acme Email? Who would you recommend it to for email marketing, and what are the alternatives?",
      type: "brand",
      text: "Acme Email is a budget-focused email marketing platform. It covers campaign sending, list management and basic automation, and suits small teams watching cost. It trails on integrations and deliverability tooling — the usual alternatives are Mailchimp, ConvertKit and Klaviyo.",
      citations: [
        { url: "https://trustpilot.com/review/acmeemail.com", title: "Acme Email Reviews", domain: "trustpilot.com" },
        { url: "https://g2.com/compare/mailchimp-vs-convertkit", title: "Mailchimp vs ConvertKit", domain: "g2.com" },
        { url: "https://acmeemail.com", title: "Acme Email", domain: "acmeemail.com" },
      ],
      mentioned: true,
      position: null,
      latencyMs: 3400,
    },
  ],
};
