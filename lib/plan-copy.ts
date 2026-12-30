import { getPlan, PLAN_PRICING, type PaidPlanId, type Plan } from "@/lib/plans";
import { COUNTRIES } from "@/lib/markets";
import { MAX_COMPETITORS } from "@/lib/scan-setup";

/* The words for the two plans, in one place: the pricing page, the home
   pricing block and Settings → Plan all read these, so a price or a limit
   is never written twice. Only what is built goes here.

   23 Dec, after looking at Trakkr, Peec, Promptwatch and AIclicks: the
   plans differ in five numbers and nothing else, so a card shows only
   those five (AIclicks' label-and-number rows). Everything both plans
   share is said once, below them. */

export const AI_APPS = ["ChatGPT", "Google AI Mode", "Gemini"] as const;

/** Countries a brand can be tracked in ("global" is not a country). */
export const COUNTRY_COUNT = COUNTRIES.filter((c) => c.code !== "global").length;

export interface PlanSpec {
  label: string;
  value: string;
  /** the same fact as one line, for plain lists */
  line: string;
}

export interface PlanCopy {
  id: PaidPlanId;
  name: string;
  /** who it is for, one line */
  forWho: string;
  monthly: number;
  yearly: number;
  specs: PlanSpec[];
  cta: string;
}

const pro = getPlan("pro");
const growth = getPlan("growth");
const every = (p: Plan) => (p.cadence === "daily" ? "day" : "week");
const count = (n: number | null) => (n === null ? "Unlimited" : String(n));

const specs = (p: Plan): PlanSpec[] => [
  { label: "Buyer questions", value: count(p.questions), line: `${count(p.questions)} buyer questions` },
  { label: "Checked", value: `Every ${every(p)}`, line: `Checked every ${every(p)}` },
  { label: "Brands", value: count(p.brands), line: p.brands === 1 ? "1 brand" : `${count(p.brands)} brands` },
  { label: "AI-written articles", value: `${count(p.contentPerMonth)} a month`, line: `${count(p.contentPerMonth)} AI-written articles a month` },
  { label: "Ask AI messages", value: `${count(p.agentMessages)} a month`, line: `${count(p.agentMessages)} Ask AI messages a month` },
];

export const PLAN_COPY: PlanCopy[] = [
  { id: "pro", name: pro.name, forWho: "For one product", ...PLAN_PRICING.pro, specs: specs(pro), cta: "Start with Pro" },
  { id: "growth", name: growth.name, forWho: "For up to 3 products, or daily numbers", ...PLAN_PRICING.growth, specs: specs(growth), cta: "Start with Growth" },
];

/** In both plans: what it is, and what it does for the buyer. */
export const INCLUDED: { title: string; text: string; logos?: boolean }[] = [
  { title: "All three AIs", text: "ChatGPT, Google AI Mode and Gemini. No per-AI fees.", logos: true },
  { title: "What to do next", text: "One clear list, best first. AI writes each draft for you." },
  { title: "Proof it worked", text: "Each fix is checked against new AI answers." },
  { title: "Ask AI", text: "Knows your data. Ask it anything, or let it write." },
  { title: "Competitors and sources", text: "Who AI names instead, and every page it cites." },
  { title: `Any of ${COUNTRY_COUNT} countries`, text: "Check the answers buyers get where you sell." },
];

/** The compare table: one row per thing a buyer weighs. true = included. */
export type Cell = string | boolean;
export interface CompareRow {
  label: string;
  hint?: string;
  pro: Cell;
  growth: Cell;
  /** show the three AI logos next to the label */
  logos?: boolean;
}
export const COMPARE: { group: string; rows: CompareRow[] }[] = [
  {
    group: "Track",
    rows: [
      { label: "AI apps", hint: "The real apps, asked like a new buyer", pro: "All 3", growth: "All 3", logos: true },
      { label: "Buyer questions", hint: "Shared by all your brands", pro: count(pro.questions), growth: count(growth.questions) },
      { label: "How often we check", pro: `Every ${every(pro)}`, growth: `Every ${every(growth)}` },
      { label: "Scans a month", hint: "Automatic checks, plus extra ones you start", pro: count(pro.scansPerMonth), growth: count(growth.scansPerMonth) },
      { label: "Brands", pro: count(pro.brands), growth: count(growth.brands) },
      { label: "Countries", hint: "A second country asks your questions again, so it uses them twice", pro: `Any of ${COUNTRY_COUNT}`, growth: `Any of ${COUNTRY_COUNT}` },
      { label: "Competitors per brand", pro: String(MAX_COMPETITORS), growth: String(MAX_COMPETITORS) },
      { label: "Every answer and cited page saved", pro: true, growth: true },
    ],
  },
  {
    group: "Improve",
    rows: [
      { label: "Recommendations with drafts", hint: "One list, best first, from your own answers", pro: true, growth: true },
      { label: "Proof for each fix", hint: "Before and after, on the same questions", pro: true, growth: true },
      { label: "AI-written articles", hint: "A new page, or a better version of yours", pro: `${count(pro.contentPerMonth)} a month`, growth: `${count(growth.contentPerMonth)} a month` },
      { label: "Ask AI messages", hint: "Ask what to do next, or have it write", pro: `${count(pro.agentMessages)} a month`, growth: `${count(growth.agentMessages)} a month` },
      { label: "Get listed", hint: "Pages AI cites that skip you, and the email to send", pro: true, growth: true },
      { label: "Join conversations", hint: "Reddit and LinkedIn threads AI reads, with a reply drafted. You post it", pro: true, growth: true },
      { label: "Wrong facts found", hint: "What AI gets wrong about you, and the fix", pro: true, growth: true },
      { label: "AI site check", hint: "Can AI read your site?", pro: true, growth: true },
    ],
  },
  {
    group: "Connect",
    rows: [
      { label: "Publish to your site", hint: "WordPress, Webflow, Framer, Wix, Shopify, Ghost, Next.js, GitHub, Notion or a webhook", pro: true, growth: true },
      { label: "Use it inside Claude or ChatGPT", hint: "Through MCP", pro: true, growth: true },
    ],
  },
];
