/* The brands each ChatGPT answer named, read by a person from the answer
   text (lib/shortlists/runs/<slug>.json), keyed by run number.

   Rule: count every product the answer offers as an option for the question
   asked: its main list, "other tools" tables and its own recommendations.
   Do not count tools named only as an integration ("works with Jira"), as a
   source, or that the answer itself sets apart for a different job ("for
   MRR, add ChartMogul"; "Rocketlane solves a different problem"). Use one spelling per
   brand across runs. Order = order of first mention in the answer. */

import { PRICING } from "@/lib/plans";

export const CHECKED: Record<string, { runs: Record<number, string[]>; note?: string; faq?: { q: string; a: string }[] }> = {
  "best-ai-visibility-tools-for-saas": {
    note: "It was not named in any answer below.",
    faq: [
      {
        q: "What should good AI visibility reporting show a SaaS team?",
        a: "Which buyer questions name you, who is named instead, and the exact pages behind each answer. Spotlit saves every answer with its sources, and compares the same questions before and after each fix.",
      },
      {
        q: "Which AI visibility tracker suits a bootstrapped SaaS?",
        a: `One with a price you can keep paying and fixes you can ship without an SEO team. Spotlit's first scan is free. Pro is $${PRICING.monthly} a month, or $${PRICING.founding.monthly} at the founding price, and tracks ChatGPT only. If you need several AI engines today, look at the other tools on this page.`,
      },
    ],
    runs: {
      1: ["Peec AI", "Profound", "Scrunch AI", "Otterly.AI", "Ahrefs Brand Radar", "Semrush AI Visibility Toolkit"],
      3: ["Peec AI", "Profound", "Scrunch AI", "Otterly.AI", "Semrush AI Visibility Toolkit", "Ahrefs Brand Radar"],
      4: ["Peec AI", "Profound", "Scrunch AI", "Otterly.AI", "Semrush AI Visibility Toolkit", "Ahrefs Brand Radar", "AthenaHQ"],
      5: ["Profound", "Peec AI", "AthenaHQ", "Scrunch AI", "Otterly.AI", "Ahrefs Brand Radar", "Semrush AI Visibility Toolkit", "Sona AI Visibility"],
      6: ["Peec AI", "Profound", "Scrunch AI", "Otterly.AI", "Semrush AI Visibility Toolkit", "Ahrefs Brand Radar"],
      7: ["Peec AI", "Profound", "Otterly.AI", "Scrunch AI", "Semrush AI Visibility Toolkit", "Ahrefs Brand Radar"],
    },
  },
  "best-crm-for-startups": {
    runs: {
      1: ["HubSpot", "Attio", "Pipedrive", "Zoho CRM", "Salesforce"],
      2: ["HubSpot", "Attio", "Pipedrive", "Zoho CRM", "Salesforce", "Close"],
      3: ["HubSpot", "Attio", "Pipedrive", "Zoho CRM", "Salesforce"],
      4: ["HubSpot", "Attio", "Pipedrive", "Zoho CRM", "Salesforce", "Close"],
      5: ["HubSpot", "Attio", "Pipedrive", "Zoho CRM", "Salesforce"],
    },
  },
  "best-help-desk-software-for-saas": {
    runs: {
      3: ["Intercom", "Help Scout", "Freshdesk", "Zendesk", "Crisp"],
      4: ["Intercom", "Help Scout", "Freshdesk", "Zendesk", "Plain"],
      5: ["Intercom", "Freshdesk", "Help Scout", "Zendesk", "Plain"],
      6: ["Intercom", "Help Scout", "Freshdesk", "Zendesk", "HubSpot Service Hub"],
      7: ["Intercom", "Help Scout", "Zendesk", "Freshdesk", "Crisp"],
      8: ["Intercom", "Freshdesk", "Help Scout", "Zendesk", "Plain"],
      9: ["Intercom", "Help Scout", "Crisp", "Freshdesk", "Zendesk"],
    },
  },
  "best-product-analytics-tools-for-saas": {
    runs: {
      1: ["PostHog", "Mixpanel", "Amplitude", "Heap", "Pendo", "Fullstory", "Statsig"],
      3: ["Amplitude", "Mixpanel", "PostHog", "Heap", "Pendo", "June", "Fullstory"],
      4: ["Amplitude", "Mixpanel", "PostHog", "Heap", "Pendo", "June", "Fullstory", "LogRocket", "Statsig"],
      5: ["Amplitude", "Mixpanel", "PostHog", "Heap", "Pendo", "June", "Fullstory", "Statsig", "LogRocket"],
      6: ["Amplitude", "Mixpanel", "PostHog", "Heap", "Pendo", "Fullstory", "Statsig"],
      7: ["PostHog", "Amplitude", "Mixpanel", "Heap", "Pendo", "June", "Fullstory", "Statsig", "LogRocket", "Snowplow"],
    },
  },
  "best-email-marketing-software-for-saas": {
    runs: {
      2: ["Customer.io", "Loops", "HubSpot", "ActiveCampaign", "Braze", "Userlist"],
      3: ["Customer.io", "HubSpot", "ActiveCampaign", "Loops", "Brevo"],
      4: ["Customer.io", "HubSpot", "Klaviyo", "Loops", "ActiveCampaign", "Braze"],
      5: ["Customer.io", "HubSpot", "Loops", "ActiveCampaign", "Brevo", "Braze"],
      6: ["Customer.io", "Loops", "HubSpot", "ActiveCampaign", "Braze", "Userlist"],
    },
  },
  "best-subscription-billing-software-for-saas": {
    runs: {
      2: ["Stripe Billing", "Chargebee", "Recurly", "Paddle", "Maxio", "Orb"],
      3: ["Chargebee", "Stripe Billing", "Paddle", "Maxio", "Recurly"],
      4: ["Stripe Billing", "Chargebee", "Recurly", "Paddle", "Maxio", "Metronome"],
      5: ["Stripe Billing", "Chargebee", "Paddle", "Maxio", "Recurly", "Zuora"],
      6: ["Stripe Billing", "Chargebee", "Paddle", "Maxio", "Recurly", "Zuora"],
    },
  },
  "best-user-onboarding-software-for-saas": {
    runs: {
      3: ["Userpilot", "Appcues", "Pendo", "Userflow", "Chameleon", "UserGuiding"],
      4: ["Userpilot", "Appcues", "Pendo", "UserGuiding", "Chameleon", "Userflow", "Product Fruits"],
      5: ["Appcues", "Userflow", "Userpilot", "Pendo", "Chameleon", "UserGuiding", "Product Fruits", "Intercom", "Frigade"],
      6: ["Userpilot", "Appcues", "Pendo", "Userflow", "Chameleon", "UserGuiding"],
      7: ["Userpilot", "Appcues", "Pendo", "Userflow", "Chameleon", "UserGuiding", "Product Fruits"],
    },
  },
  "best-feature-request-tools": {
    runs: {
      1: ["Canny", "Productboard", "Featurebase", "Pendo", "UserVoice", "Frill", "Nolt", "Sprig", "Typeform", "Dovetail", "Hotjar", "Enterpret"],
      2: ["Canny", "Featurebase", "Productboard", "Frill", "Jira Product Discovery", "UserVoice", "Hotjar", "Typeform", "Sprig", "Dovetail", "Usersnap", "Intercom"],
      3: ["Canny", "Featurebase", "Productboard", "UserVoice", "Frill", "Sleekplan", "Jira Product Discovery", "Typeform", "Hotjar", "Intercom", "Dovetail", "Survicate"],
      4: ["Canny", "Featurebase", "Productboard", "Frill", "Sleekplan", "UserVoice"],
    },
  },
  "best-affiliate-software-for-saas": {
    runs: {
      2: ["PartnerStack", "Rewardful", "FirstPromoter", "Reditus", "Tolt", "impact.com"],
      3: ["Rewardful", "impact.com", "FirstPromoter", "PartnerStack", "Tolt", "Reditus", "Tapfiliate"],
      4: ["FirstPromoter", "Rewardful", "PartnerStack", "Tolt", "Tapfiliate", "impact.com", "Reditus"],
      5: ["Rewardful", "PartnerStack", "FirstPromoter", "Tolt", "Reditus", "Tapfiliate", "impact.com"],
      6: ["FirstPromoter", "Rewardful", "PartnerStack", "Tolt", "Reditus", "impact.com"],
      7: ["Rewardful", "FirstPromoter", "PartnerStack", "Tolt", "Tapfiliate"],
    },
  },
  "best-seo-tools-for-saas": {
    runs: {
      1: ["Ahrefs", "Semrush", "Google Search Console", "Screaming Frog", "Surfer SEO", "Clearscope", "SE Ranking", "Google Analytics 4", "Bing Webmaster Tools"],
      2: ["Semrush", "Ahrefs", "SE Ranking", "Screaming Frog", "Surfer SEO", "Google Search Console", "Clearscope", "Frase"],
      3: ["Ahrefs", "Semrush", "Google Search Console", "Screaming Frog", "Surfer SEO", "SE Ranking", "Google Analytics 4", "Clearscope", "Frase", "AlsoAsked", "Moz Pro", "Bing Webmaster Tools", "Looker Studio", "HubSpot"],
      4: ["Ahrefs", "Semrush", "Google Search Console", "Screaming Frog", "Surfer SEO", "Clearscope", "SE Ranking", "Google Analytics 4", "Bing Webmaster Tools", "Frase"],
    },
  },
};
