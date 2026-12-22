/* ── Plan / feature gating ──────────────────────────────────────────────
   Trakkr's model: stay logged in, tiles show "—" with inline "Upgrade",
   and the URL carries the feature: /app/upgrade?feature=sources.
   Otterly does the opposite — trial ends and everything locks.
   We follow Trakkr. ──────────────────────────────────────────────────── */

export type PlanId = "free" | "pro" | "growth" | "team";

/** The plans a customer can buy. */
export type PaidPlanId = "pro" | "growth";

/* Two plans (founder, 21 Dec; was one $29 plan since 24 Oct).
   Pro $29 / $290 a year: one brand in one country, checked every week.
   Growth $99 / $990 a year: three tracked places, checked every day.
   The first 100 customers (both plans together) get the founding price
   for as long as they stay subscribed: Pro $19 / $190, Growth $59 / $590.
   It is a Polar discount applied at checkout (lib/billing.ts), so the list
   price stays the real price. Every plan asks all three AIs. "free" is the
   free first scan, with no tracking. "team" = founder's internal plan. */
export const PLAN_PRICING: Record<PaidPlanId, { monthly: number; yearly: number; founding: { monthly: number; yearly: number } }> = {
  pro: { monthly: 29, yearly: 290, founding: { monthly: 19, yearly: 190 } },
  growth: { monthly: 99, yearly: 990, founding: { monthly: 59, yearly: 590 } },
};

/** Founding spots, shared by both plans. */
export const FOUNDING_SPOTS = 100;

/* Kept for older callers: the Pro prices. */
export const PRICING = {
  monthly: PLAN_PRICING.pro.monthly,
  yearly: PLAN_PRICING.pro.yearly,
  founding: { ...PLAN_PRICING.pro.founding, spots: FOUNDING_SPOTS },
} as const;

export type BillingInterval = "month" | "year";

export function isPaidPlan(v: unknown): v is PaidPlanId {
  return v === "pro" || v === "growth";
}

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  price: number | null;
  yearlyPrice: number | null;
  scansPerMonth: number | null;
  fixesPerMonth: number;
  /** content pieces (new pages or improved pages) a month; TEST values */
  contentPerMonth: number | null;
  /** null = unlimited */
  brands: number | null;
  /** tracked places: one brand in one country is one place. null = unlimited */
  places: number | null;
  /** how often tracked brands are checked again; null = never (free scan) */
  cadence: "daily" | "weekly" | null;
  /** Ask AI messages a month (fair use); null = unlimited */
  agentMessages: number | null;
  seats: number;
  features: FeatureKey[];
}

export type FeatureKey =
  | "basic_report"
  | "full_sources"
  | "sentiment"
  | "tracking"
  | "playbooks"
  | "competitors"
  | "api"
  | "whitelabel"
  | "priority_support";

export interface FeatureInfo {
  key: FeatureKey;
  label: string;
  description: string;
  requiredPlan: PlanId;
}

export const FEATURES: Record<FeatureKey, FeatureInfo> = {
  basic_report: {
    key: "basic_report",
    label: "AI visibility report",
    description: "Full scan with visibility score, brand ranking, and top 8 sources.",
    requiredPlan: "free",
  },
  full_sources: {
    key: "full_sources",
    label: "Full source list",
    description: "See every domain AI cites in your category — not just the top 8.",
    requiredPlan: "pro",
  },
  sentiment: {
    key: "sentiment",
    label: "Sentiment analysis",
    description: "Is AI recommending you, or just naming you? Know the difference.",
    requiredPlan: "pro",
  },
  tracking: {
    key: "tracking",
    label: "Weekly tracking",
    description: "Automatic weekly scans. See what changed — New, Increased, Stable, Decreased, Lost.",
    /* free covers one tracked brand (lib/rescan.ts); Pro tracks more */
    requiredPlan: "free",
  },
  playbooks: {
    key: "playbooks",
    label: "Fix playbooks",
    description: "Step-by-step instructions to get listed on each source that matters.",
    requiredPlan: "pro",
  },
  competitors: {
    key: "competitors",
    label: "Deep competitor intel",
    description: "Track up to 10 competitors. See their source overlap and citation gaps.",
    requiredPlan: "pro",
  },
  api: {
    key: "api",
    label: "API access",
    description: "Programmatic access to your scan data. Build custom dashboards and integrations.",
    requiredPlan: "team",
  },
  whitelabel: {
    key: "whitelabel",
    label: "White-label reports",
    description: "Share branded reports with your clients. Your logo, your domain.",
    requiredPlan: "team",
  },
  priority_support: {
    key: "priority_support",
    label: "Priority support",
    description: "Direct line to the team. Response within 4 hours.",
    requiredPlan: "team",
  },
};

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free scan",
    tagline: "One scan to see where you stand",
    price: 0,
    yearlyPrice: 0,
    /* The free first scan (24 Oct): one brand, one scan a month, the full
       report, no weekly tracking (lib/rescan.ts skips free accounts). */
    scansPerMonth: 1,
    fixesPerMonth: 999,
    contentPerMonth: 1,
    brands: 1,
    places: 1,
    cadence: null,
    agentMessages: 20,
    seats: 1,
    features: ["basic_report", "full_sources", "playbooks", "competitors"],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "One product, tracked every week",
    /* Sold through Polar (lib/billing.ts). yearlyPrice = per month on the
       yearly plan, rounded down ($290 / 12). */
    price: PLAN_PRICING.pro.monthly,
    yearlyPrice: Math.floor(PLAN_PRICING.pro.yearly / 12),
    scansPerMonth: 30,
    fixesPerMonth: 999,
    contentPerMonth: 8,
    brands: 1,
    places: 1,
    cadence: "weekly",
    agentMessages: 300,
    seats: 1,
    features: [
      "basic_report",
      "full_sources",
      "sentiment",
      "tracking",
      "playbooks",
      "competitors",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "More brands or countries, tracked every day",
    price: PLAN_PRICING.growth.monthly,
    yearlyPrice: Math.floor(PLAN_PRICING.growth.yearly / 12),
    scansPerMonth: 120,
    fixesPerMonth: 999,
    contentPerMonth: 30,
    brands: 3,
    places: 3,
    cadence: "daily",
    agentMessages: 1000,
    seats: 3,
    features: [
      "basic_report",
      "full_sources",
      "sentiment",
      "tracking",
      "playbooks",
      "competitors",
    ],
  },
  {
    id: "team",
    /* Internal, never sold (9 Nov): the founder's own accounts, set by hand
       in profiles.plan, for outreach — scanning many prospects' brands.
       Unlimited brands and scans. New brands are not weekly-tracked by
       default (lib/clients.ts), so this adds no rescan load. */
    name: "Founder",
    tagline: "Internal: unlimited brands and scans",
    price: null,
    yearlyPrice: null,
    scansPerMonth: null,
    fixesPerMonth: 999,
    contentPerMonth: 100,
    brands: null,
    places: null,
    cadence: "weekly",
    agentMessages: null,
    seats: 10,
    features: [
      "basic_report",
      "full_sources",
      "sentiment",
      "tracking",
      "playbooks",
      "competitors",
      "api",
      "whitelabel",
      "priority_support",
    ],
  },
];

export function getPlan(id: PlanId): Plan {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

export function canAccess(userPlan: PlanId, feature: FeatureKey): boolean {
  const plan = getPlan(userPlan);
  return plan.features.includes(feature);
}

export function upgradeUrl(feature: FeatureKey): string {
  return `/app/upgrade?feature=${feature}`;
}

export function requiredPlanFor(feature: FeatureKey): Plan {
  return getPlan(FEATURES[feature].requiredPlan);
}

export function fixLimit(planId: PlanId): number {
  return getPlan(planId).fixesPerMonth;
}

export function repeatRunCount(planId: PlanId): number {
  return planId === "free" ? 3 : 5;
}
