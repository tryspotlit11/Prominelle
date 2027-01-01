import type { Block } from "@/lib/docs/types";
import { FACTS } from "@/lib/site-data";
import { shotFile } from "./shots";

/* Checked facts about each tool, written once so a price is never different
   on two pages. Every number was read on the tool's own page on December 30,
   2026. The opinion (best for, good, to weigh) is written per article. */

export const CHECKED = "December 30, 2026";
export const AUTHOR = { name: "Prominelle team", role: "Research & product" };

type ToolBlock = Extract<Block, { t: "tool" }>;
type Base = Pick<ToolBlock, "name" | "domain" | "facts" | "link" | "image" | "check">;

const BASE = {
  prominelle: {
    name: "Prominelle",
    domain: "prominelle.com",
    check: "This is our product. Pro checks once a week in three AI apps. If you need daily numbers on Pro, or Perplexity, Claude or Copilot at all, buy something else. Run the free scan before you decide.",
    facts: [
      ["Price", "Pro $29/month, Growth $99/month"],
      ["Questions", "25 on Pro, 50 on Growth"],
      ["AI apps", "ChatGPT, Google AI Mode, Gemini"],
      ["How often", "Weekly on Pro, daily on Growth"],
      ["Free look", `${FACTS.priceDetail}`],
      ["Brands", "1 on Pro, 3 on Growth"],
    ],
    link: { href: "/pricing", label: "Prominelle pricing" },
    image: shotFile("prominelle-fixes", "Prominelle worklist ranked by impact, a drafted outreach email, fixes by status and a before and after result", "Prominelle: what to do next, best first, with a finished page waiting for approval. A real scan of Tally, a public brand that is not our customer."),
  },
  peec: {
    name: "Peec AI",
    domain: "peec.ai",
    check: "You pick three engines, so make sure the apps your buyers use fit in three. Starter has one project. A second brand means Pro at $245.",
    facts: [
      ["Price", "Starter $95, Pro $245, Advanced $495 a month"],
      ["Questions", "50, 150 and 350"],
      ["AI engines", "Choose 3 on each self-serve plan"],
      ["How often", "Daily"],
      ["Free look", "Free trial"],
      ["Seats", "Unlimited users"],
    ],
    link: { href: "https://peec.ai/pricing", label: "Peec AI pricing" },
    image: shotFile("peec-dashboard", "Peec AI dashboard with visibility, sentiment, position, win rate and a list of claims AI makes about the brand", "Peec AI's brand view, from its homepage on December 30, 2026."),
  },
  otterly: {
    name: "OtterlyAI",
    domain: "otterly.ai",
    check: "Work out your credits first. Claude and DeepSeek use three per check, Grok uses eight, and a second country counts again. The next plan is $189.",
    facts: [
      ["Price", "Lite $29, Standard $189, Premium $489 a month"],
      ["Questions", "About 20, 160 and 535 with three basic engines"],
      ["AI engines", "Pick from 12. Some cost more credits"],
      ["How often", "Daily"],
      ["Free look", "Free trial"],
      ["Seats", "Unlimited team members"],
    ],
    link: { href: "https://otterly.ai/pricing", label: "OtterlyAI pricing" },
    image: shotFile("otterly-dashboard", "OtterlyAI brand report with brand coverage over time, brand mentions and average brand position", "OtterlyAI's brand report, as shown on its homepage on December 30, 2026."),
  },
  profound: {
    name: "Profound",
    domain: "tryprofound.com",
    check: "Ask for the yearly total, the contract length and the engines included, in writing. Many articles still quote prices that ended in September 2026.",
    facts: [
      ["Price", "Custom. No public price for brands"],
      ["Questions", "Set in your contract"],
      ["AI engines", "Up to 11"],
      ["How often", "Daily"],
      ["Free look", "None listed. You book a demo"],
      ["Security", "SSO/SAML and SOC 2"],
    ],
    link: { href: "https://www.tryprofound.com/pricing", label: "Profound pricing" },
    image: shotFile("profound-dashboard", "Profound visibility score chart next to a ranked list of competing brands", "Profound's Answer Engine Insights, as shown on its product page on December 30, 2026."),
  },
  searchable: {
    name: "Searchable",
    domain: "searchable.com",
    check: "Add up your engines. Google AI Mode is $25 a month extra, Gemini $50 and full Claude tracking $200.",
    facts: [
      ["Price", "Pro $125, Scale $400 a month"],
      ["Questions", "100 and 500"],
      ["AI engines", "ChatGPT, Google AI Overviews, Perplexity. Others are paid add-ons"],
      ["Content", "20 articles a month on Pro, 80 on Scale"],
      ["Free look", "14-day trial"],
      ["Seats", "Unlimited"],
    ],
    link: { href: "https://www.searchable.com/pricing", label: "Searchable pricing" },
    image: shotFile("searchable-dashboard", "Searchable visibility overview with a trend chart and a ranking of competing brands", "Searchable's visibility overview, as shown on its homepage on December 30, 2026."),
  },
  sevisible: {
    name: "SE Visible",
    domain: "seranking.com",
    check: "The pricing page opens on yearly prices ($71 for Basic). Switch it to monthly to see $89. Basic gives each project one location.",
    facts: [
      ["Price", "Basic $89, Core $189, Agency $399 a month"],
      ["Questions", "75, 200 and 1,000"],
      ["AI engines", "Every engine in the plan checks every question"],
      ["How often", "Daily"],
      ["Free look", "14-day trial"],
      ["Projects", "5 on Basic, one location each"],
    ],
    link: { href: "https://visible.seranking.com/pricing/", label: "SE Visible pricing" },
    image: shotFile("se-visible-pricing", "SE Visible Basic, Core and Agency plans with tracked prompts and AI answers per month", "SE Visible's plans on December 30, 2026. Monthly prices shown; the page opens on yearly ones."),
  },
  llmrefs: {
    name: "LLMrefs",
    domain: "llmrefs.com",
    check: "The pricing page calls $79 a limited-time offer. Ask how long you keep it, and whether your plan refreshes weekly or daily, because two of its pages differ.",
    facts: [
      ["Price", "$79/month, one plan"],
      ["Questions", "500 prompts"],
      ["AI engines", "All its engines, no extra fee"],
      ["How often", "Weekly"],
      ["Free look", "7-day trial"],
      ["Seats", "Unlimited members and projects"],
    ],
    link: { href: "https://llmrefs.com/pricing", label: "LLMrefs pricing" },
    image: shotFile("llmrefs-dashboard", "LLMrefs keyword report with brand rankings, share of voice, position and citations", "LLMrefs tracks keywords and writes the prompts for you. From its website, December 30, 2026."),
  },
  geoptie: {
    name: "Geoptie",
    domain: "geoptie.com",
    check: "Starter's 15 questions are the real limit. API, MCP and white-label reports start on the $99 plan.",
    facts: [
      ["Price", "Starter $49, Professional $99, Business $249 a month"],
      ["Questions", "15, 100 and 300"],
      ["AI engines", "Any 4 of 10 per brand, on every plan"],
      ["How often", "Daily"],
      ["Brands", "2, 10 and unlimited"],
      ["Content", "Unlimited content and audits"],
    ],
    link: { href: "https://geoptie.com/pricing", label: "Geoptie pricing" },
    image: shotFile("geoptie-pricing", "Geoptie Starter, Professional and Business plans at 49, 99 and 249 dollars a month", "Geoptie's plans on December 30, 2026."),
  },
  promptmonitor: {
    name: "Promptmonitor",
    domain: "promptmonitor.io",
    check: "Starter checks twice a week and covers three engines. Claude and daily checks start with Growth at $79.",
    facts: [
      ["Price", "Starter $39, Growth $79, Pro $149 a month"],
      ["Questions", "25, 50 and 150"],
      ["AI engines", "ChatGPT, Gemini and Perplexity on Starter"],
      ["How often", "Twice a week on Starter, daily from Growth"],
      ["Free look", "7-day trial"],
      ["Websites", "1 on Starter"],
    ],
    link: { href: "https://promptmonitor.io/pricing", label: "Promptmonitor pricing" },
    image: shotFile("promptmonitor-pricing", "Promptmonitor Starter, Growth, Pro and Enterprise plans", "Promptmonitor's plans on December 30, 2026."),
  },
  aiclicks: {
    name: "AIclicks",
    domain: "aiclicks.io",
    check: "The trial is three days and needs a card. Starter covers one website and one country, and the next plan is $189.",
    facts: [
      ["Price", "Starter $59, Pro $189, Business $499 a month"],
      ["Questions", "30, 150 and 300"],
      ["AI engines", "Choose 3, 4 or 6"],
      ["How often", "Daily"],
      ["Content", "5 articles a month on Starter"],
      ["Free look", "3-day trial"],
    ],
    link: { href: "https://aiclicks.io/pricing", label: "AIclicks pricing" },
    image: shotFile("aiclicks-pricing", "AIclicks Starter, Pro, Business and Enterprise plans compared", "AIclicks' plans on December 30, 2026."),
  },
  scrunch: {
    name: "Scrunch",
    domain: "scrunch.com",
    check: "Agent Pages, the API and SSO are only in Enterprise. If one of those is your reason to buy, get that quote first.",
    facts: [
      ["Price", "Core $250/month, Enterprise custom"],
      ["Volume", "15,000 AI responses a month"],
      ["AI engines", "8 on Core"],
      ["Brands and seats", "1 brand, 5 seats"],
      ["Content", "10 pages written and 10 improved a month"],
      ["Free look", "7-day trial"],
    ],
    link: { href: "https://scrunch.com/pricing", label: "Scrunch pricing" },
    image: shotFile("scrunch-pricing", "Scrunch Core plan at 250 dollars a month next to its Enterprise plan", "Scrunch's plans on December 30, 2026."),
  },
  hubspot: {
    name: "HubSpot AEO",
    domain: "hubspot.com",
    check: "Claude, AI Mode and AI Overviews were in public beta when we looked. If you have Marketing Hub Pro or Enterprise, it may already be in your plan.",
    facts: [
      ["Price", "$50/month, or $45 billed yearly"],
      ["Questions", "25, with more to buy"],
      ["AI engines", "ChatGPT, Gemini, Perplexity, Claude, Google AI Mode, AI Overviews"],
      ["Stage", "Claude, AI Mode and AI Overviews in public beta"],
      ["Free look", "Free trial, no card"],
      ["Works with", "HubSpot"],
    ],
    link: { href: "https://www.hubspot.com/products/aeo", label: "HubSpot AEO" },
    image: shotFile("hubspot-aeo", "HubSpot AEO dashboard with a brand visibility gauge and a trend line per AI engine", "HubSpot AEO's dashboard, from its product page on December 30, 2026."),
  },
  semrush: {
    name: "Semrush AI Visibility Toolkit",
    domain: "semrush.com",
    check: "The $99 is a yearly deal for one domain, and this toolkit has no free trial. Ask what a second user costs, because its own pages differ.",
    facts: [
      ["Price", "$99/month per domain, billed yearly"],
      ["Questions", "25 of your own, checked daily"],
      ["AI engines", "ChatGPT, Google AI, Gemini, Perplexity"],
      ["Extra room", "50 more prompts for $60/month"],
      ["Free look", "No free trial for this toolkit"],
      ["Bundle", "Semrush One adds the SEO tools"],
    ],
    link: { href: "https://www.semrush.com/pricing/ai/", label: "Semrush AI Visibility Toolkit pricing" },
    image: shotFile("semrush-visibility", "Semrush AI Visibility card with a score out of 100, a trend per AI engine and mentions over time", "How Semrush draws its AI Visibility report on its product page, December 30, 2026. It is an illustration, not a live account."),
  },
  ahrefs: {
    name: "Ahrefs Brand Radar",
    domain: "ahrefs.com",
    check: "Know which half you are buying: your own prompts from $50, or the big index from $199. Some engines use many more checks than others.",
    facts: [
      ["Price", "Your own prompts from $50/month, the index from $199"],
      ["Volume", "2,500 checks a month for $50"],
      ["AI engines", "8 for your own prompts, 5 in the index"],
      ["How often", "Daily, weekly or monthly, per engine"],
      ["Free look", "5 to 20 daily prompts inside paid Ahrefs plans"],
      ["Index", "625 million prompts, history from 2025"],
    ],
    link: { href: "https://ahrefs.com/brand-radar", label: "Ahrefs Brand Radar" },
    image: shotFile("ahrefs-brand-radar", "Ahrefs Brand Radar overview with AI share of voice, search demand, web visibility and mentions per brand", "Ahrefs Brand Radar's overview, from its product page on December 30, 2026."),
  },
  rankscale: {
    name: "Rankscale",
    domain: "rankscale.ai",
    check: "4,800 answers is the most Pro can give. Multiply your questions, engines and checks a month to see if you fit.",
    facts: [
      ["Price", "Pro $99, Pro+ $229, Growth $385, Enterprise $780 a month"],
      ["Volume", "Up to 4,800 AI answers a month on Pro"],
      ["AI engines", "20+ apps and models, on every plan"],
      ["Brands", "10 dashboards on Pro"],
      ["Free look", "7-day trial"],
      ["Audits", "50 page audits a month on Pro"],
    ],
    link: { href: "https://rankscale.ai/pricing", label: "Rankscale pricing" },
    image: shotFile("rankscale-dashboard", "Rankscale dashboard for HubSpot with visibility, mentions, sources, citations, sentiment and a trend against rivals", "Rankscale's dashboard, from its homepage on December 30, 2026."),
  },
  athenahq: {
    name: "AthenaHQ",
    domain: "athenahq.ai",
    check: "Starter works on credits: 3,600 answers a month. The API is a paid add-on on that plan.",
    facts: [
      ["Price", "Starter $295/month, Enterprise custom"],
      ["Volume", "3,600 AI answers a month on Starter"],
      ["AI engines", "11 on Starter, 5 on the free plan"],
      ["Seats", "Unlimited"],
      ["Free look", "Essential plan with 300 free credits"],
      ["API", "Paid add-on on Starter"],
    ],
    link: { href: "https://athenahq.ai/plans", label: "AthenaHQ plans" },
    image: shotFile("athenahq-competitors", "AthenaHQ competitor heatmap showing how often each brand is mentioned per topic", "AthenaHQ's competitor heatmap, from its platform page on December 30, 2026."),
  },
  ziptie: {
    name: "ZipTie",
    domain: "ziptie.ai",
    check: "Do the sum for your own case: questions × engines × checks × about one cent. The API, MCP and content writing are add-ons.",
    facts: [
      ["Price", "About $0.01 per question, per engine, per check"],
      ["Example", "50 daily questions on 3 engines: $42.75/month"],
      ["AI engines", "7, Google and Bing included. No Claude"],
      ["How often", "Daily, weekly or monthly"],
      ["Free look", "7-day trial, no card"],
      ["Seats", "Unlimited, with unlimited projects"],
    ],
    link: { href: "https://ziptie.ai/pricing/", label: "ZipTie pricing" },
    image: shotFile("ziptie-overview", "ZipTie overview with AI Success Score, citations rate, mentions rate, sentiment and engine performance", "ZipTie's overview, from its website on December 30, 2026. Note the “could be noise” labels."),
  },
} satisfies Record<string, Base>;

export type ToolId = keyof typeof BASE;

/* The tools that have their own page against ours. Added to every review, so
   a reader (and a crawler) can reach the full comparison from any list. */
const VERSUS: Partial<Record<ToolId, string>> = {
  peec: "peec", otterly: "otterly", profound: "profound", searchable: "searchable", sevisible: "se-visible", llmrefs: "llmrefs", aiclicks: "aiclicks",
  scrunch: "scrunch", hubspot: "hubspot-aeo", semrush: "semrush", ahrefs: "ahrefs-brand-radar", rankscale: "rankscale", athenahq: "athenahq", ziptie: "ziptie",
};

/** One reviewed tool: checked facts from here, the opinion from the article. */
export function tool(id: ToolId, own: Pick<ToolBlock, "bestFor" | "body" | "pros" | "cons"> & { image?: ToolBlock["image"] | null }): Block {
  const { image, ...rest } = own;
  const b: Base = BASE[id];
  const vs = VERSUS[id];
  return { t: "tool", ...b, facts: b.facts as [string, string][], image: image === null ? undefined : (image ?? b.image), ...rest, body: vs ? [...rest.body, `Side by side with ours: [Prominelle vs ${b.name}](/compare/${vs}).`] : rest.body };
}

/** The sources list for the tools a page covers. */
export const toolSources = (...ids: ToolId[]) =>
  ids.map((id) => ({ label: BASE[id].link.label, href: BASE[id].link.href, note: `read ${CHECKED}` }));

/** Our own answer set, described the same way everywhere. */
export const ANSWER_SET =
  "We tracked buyer questions about AI visibility tools in ChatGPT (160 answers), Google AI Mode (95) and Gemini (98) from December 15 to 26, 2026: 353 saved answers. None of the questions named us, but some name Peec, Otterly, Profound or Searchable, which lifts those brands' counts.";

/** Said at the top of every list we are on: how it is ordered, and that one tool is ours. */
export const orderNote = (how: string): Block => ({
  t: "callout",
  tone: "note",
  title: "How this list is ordered",
  text: `${how} We make Prominelle, so we do not call it the best one here. Each tool has a “Check before you pay” line, ours too.`,
});
