/* What each AI visibility tool would cost for one need: how many questions,
   how often, in which AI apps. Used by /tools/ai-visibility-cost-calculator.

   Every price and limit was read on the tool's own page on December 30 or 31,
   2026 (the same facts as lib/guides/tools.ts). When a page does not say if an
   app is covered, we treat it as not covered and the reason says so.
   Pure data and arithmetic: safe in the browser. */

export const APPS = [
  ["chatgpt", "ChatGPT"],
  ["aimode", "Google AI Mode"],
  ["aio", "Google AI Overviews"],
  ["gemini", "Gemini"],
  ["perplexity", "Perplexity"],
  ["claude", "Claude"],
  ["copilot", "Copilot"],
] as const;

export type App = (typeof APPS)[number][0];
export type Need = { questions: number; daily: boolean; apps: App[] };
export const PRICES_READ = "2026-12-31";

type Plan = {
  name: string;
  price: number;
  /** most questions the plan holds */
  questions?: number;
  /** most answers a month, for plans sold by volume */
  answers?: number;
  /** how many apps you may pick */
  pick?: number;
  daily?: boolean;
  apps?: App[];
};

type Tool = {
  id: string;
  name: string;
  domain: string;
  url: string;
  apps: App[];
  /** extra monthly price for an app */
  addOn?: Partial<Record<App, number>>;
  /** an app that uses more of the monthly volume */
  weight?: Partial<Record<App, number>>;
  /** the tool always checks daily, so a weekly need still uses daily volume */
  alwaysDaily?: boolean;
  plans: Plan[];
  note: string;
  ours?: boolean;
  /** the price is our own maths, not a plan on the page */
  estimate?: boolean;
};

const ALL: App[] = ["chatgpt", "aimode", "aio", "gemini", "perplexity", "claude", "copilot"];
const without = (...x: App[]) => ALL.filter((a) => !x.includes(a));

export const TOOLS: Tool[] = [
  {
    id: "prominelle", name: "Prominelle", domain: "prominelle.com", url: "/pricing", ours: true,
    apps: ["chatgpt", "aimode", "gemini"],
    plans: [
      { name: "Pro", price: 29, questions: 25, daily: false },
      { name: "Growth", price: 99, questions: 50 },
    ],
    note: "Drafted fixes included. 1 brand on Pro, 3 on Growth",
  },
  {
    id: "otterly", name: "OtterlyAI", domain: "otterly.ai", url: "https://otterly.ai/pricing", alwaysDaily: true,
    apps: ALL, weight: { claude: 3 },
    plans: [
      { name: "Lite", price: 29, answers: 2000 },
      { name: "Standard", price: 189, answers: 14400 },
      { name: "Premium", price: 489, answers: 48150 },
    ],
    note: "Sold by credits, so this is our estimate",
  },
  {
    id: "promptmonitor", name: "Promptmonitor", domain: "promptmonitor.io", url: "https://promptmonitor.io/pricing",
    apps: ["chatgpt", "gemini", "perplexity", "claude"],
    plans: [
      { name: "Starter", price: 39, questions: 25, daily: false, apps: ["chatgpt", "gemini", "perplexity"] },
      { name: "Growth", price: 79, questions: 50 },
      { name: "Pro", price: 149, questions: 150 },
    ],
    note: "Starter checks twice a week",
  },
  {
    id: "geoptie", name: "Geoptie", domain: "geoptie.com", url: "https://geoptie.com/pricing",
    apps: ALL,
    plans: [
      { name: "Starter", price: 49, questions: 15, pick: 4 },
      { name: "Professional", price: 99, questions: 100, pick: 4 },
      { name: "Business", price: 249, questions: 300, pick: 4 },
    ],
    note: "You pick any 4 apps for each brand",
  },
  {
    id: "hubspot", name: "HubSpot AEO", domain: "hubspot.com", url: "https://www.hubspot.com/products/aeo",
    apps: without("copilot"),
    plans: [{ name: "AEO", price: 50, questions: 25, daily: false }],
    note: "The page does not say how often it checks. More questions cost extra",
  },
  {
    id: "aiclicks", name: "AIclicks", domain: "aiclicks.io", url: "https://aiclicks.io/pricing",
    apps: ALL,
    plans: [
      { name: "Starter", price: 59, questions: 30, pick: 3 },
      { name: "Pro", price: 189, questions: 150, pick: 4 },
      { name: "Business", price: 499, questions: 300, pick: 6 },
    ],
    note: "Claude and Perplexity are marked “API” in its table",
  },
  {
    id: "llmrefs", name: "LLMrefs", domain: "llmrefs.com", url: "https://llmrefs.com/pricing",
    apps: ALL,
    plans: [{ name: "One plan", price: 79, questions: 500, daily: false }],
    note: "Prompts are built from your keywords. The price is marked as limited-time",
  },
  {
    id: "sevisible", name: "SE Visible", domain: "seranking.com", url: "https://visible.seranking.com/pricing/",
    apps: without("perplexity", "claude"),
    plans: [
      { name: "Basic", price: 89, questions: 75 },
      { name: "Core", price: 189, questions: 200 },
      { name: "Agency", price: 399, questions: 1000 },
    ],
    note: "Every app in the plan checks every question",
  },
  {
    id: "peec", name: "Peec AI", domain: "peec.ai", url: "https://peec.ai/pricing",
    apps: without("claude", "copilot"),
    plans: [
      { name: "Starter", price: 95, questions: 50, pick: 3 },
      { name: "Pro", price: 245, questions: 150, pick: 3 },
      { name: "Advanced", price: 495, questions: 350, pick: 3 },
    ],
    note: "You pick 3 apps. Claude only on Enterprise",
  },
  {
    id: "rankscale", name: "Rankscale", domain: "rankscale.ai", url: "https://rankscale.ai/pricing",
    apps: ALL,
    plans: [{ name: "Pro", price: 99, answers: 4800 }],
    note: "Up to 4,800 answers on Pro. Bigger plans from $229",
  },
  {
    id: "semrush", name: "Semrush AI Visibility", domain: "semrush.com", url: "https://www.semrush.com/pricing/ai/",
    apps: ["chatgpt", "aimode", "aio", "gemini", "perplexity"],
    plans: [
      { name: "Toolkit", price: 99, questions: 25 },
      { name: "Toolkit + 50 prompts", price: 159, questions: 75 },
    ],
    note: "This price needs yearly billing. One domain",
  },
  {
    id: "searchable", name: "Searchable", domain: "searchable.com", url: "https://www.searchable.com/pricing",
    apps: without("copilot"), addOn: { aimode: 25, gemini: 50, claude: 200 },
    plans: [
      { name: "Pro", price: 125, questions: 100 },
      { name: "Scale", price: 400, questions: 500 },
    ],
    note: "Some apps are paid add-ons. They are counted in this price",
  },
  {
    id: "ahrefs", name: "Ahrefs custom prompts", domain: "ahrefs.com", url: "https://ahrefs.com/brand-radar",
    apps: without("copilot"), weight: { claude: 8 },
    plans: [
      { name: "2,500 checks", price: 50, answers: 2500 },
      { name: "7,000 checks", price: 100, answers: 7000 },
      { name: "25,000 checks", price: 250, answers: 25000 },
    ],
    note: "Your own prompts only. The big prompt index is extra, from $199",
  },
  {
    id: "ziptie", estimate: true, name: "ZipTie", domain: "ziptie.ai", url: "https://ziptie.ai/pricing/",
    apps: without("claude", "copilot"),
    plans: [],
    note: "About 1 cent per check, so this is our estimate. A minimum may apply: its smallest preset is $25.65",
  },
  {
    id: "scrunch", name: "Scrunch", domain: "scrunch.com", url: "https://scrunch.com/pricing",
    apps: without("claude", "copilot"),
    plans: [{ name: "Core", price: 250, answers: 15000 }],
    note: "15,000 answers a month, 5 seats",
  },
  {
    id: "athenahq", name: "AthenaHQ", domain: "athenahq.ai", url: "https://athenahq.ai/plans",
    apps: ALL,
    plans: [{ name: "Starter", price: 295, answers: 3600 }],
    note: "3,600 answers a month, one credit each",
  },
];

const CHECKS = { daily: 30, weekly: 30 / 7 };
const label = (a: App) => APPS.find(([id]) => id === a)![1];
const usd = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);
export const money = usd;

export type Fit = { tool: Tool; plan: string; price: number };
export type Miss = { tool: Tool; why: string };

/** answers a month this need produces */
export const answersFor = (n: Need) => Math.round(n.questions * n.apps.length * (n.daily ? CHECKS.daily : CHECKS.weekly));

function quote(tool: Tool, need: Need): Fit | Miss {
  const missing = need.apps.filter((a) => !tool.apps.includes(a));
  if (missing.length) {
    const names = missing.map(label).join(" or ");
    return { tool, why: tool.ours ? `We do not track ${names}` : `Its page does not list ${names}` };
  }

  const addOn = need.apps.reduce((n, a) => n + (tool.addOn?.[a] ?? 0), 0);
  const perCheck = need.apps.reduce((n, a) => n + (tool.weight?.[a] ?? 1), 0);
  const volume = need.questions * perCheck * (need.daily || tool.alwaysDaily ? CHECKS.daily : CHECKS.weekly);

  if (tool.id === "ziptie") {
    return { tool, plan: "Pay per check", price: Math.max(1, Math.round(volume * 0.0095)) };
  }

  const fits = tool.plans.find(
    (p) =>
      (p.questions === undefined || need.questions <= p.questions) &&
      (p.answers === undefined || volume <= p.answers) &&
      (p.pick === undefined || need.apps.length <= p.pick) &&
      (!need.daily || p.daily !== false) &&
      (p.apps === undefined || need.apps.every((a) => p.apps!.includes(a))),
  );
  if (fits) return { tool, plan: fits.name, price: fits.price + addOn };

  /* the first reason that holds on every plan */
  if (need.daily && tool.plans.every((p) => p.daily === false)) return { tool, why: "No daily checks on a public plan" };
  if (tool.plans.every((p) => p.pick !== undefined && need.apps.length > p.pick)) {
    return { tool, why: `You can pick at most ${Math.max(...tool.plans.map((p) => p.pick ?? 0))} apps` };
  }
  const most = Math.max(...tool.plans.map((p) => p.questions ?? 0));
  if (most && need.questions > most) return { tool, why: `Public plans stop at ${most} questions` };
  return { tool, why: "Needs a bigger plan or a quote" };
}

export function compare(need: Need): { fits: Fit[]; misses: Miss[] } {
  const all = TOOLS.map((t) => quote(t, need));
  return {
    fits: all.filter((x): x is Fit => "price" in x).sort((a, b) => a.price - b.price || Number(a.tool.ours ?? false) - Number(b.tool.ours ?? false)),
    misses: all.filter((x): x is Miss => "why" in x),
  };
}
