/* ── Plan / feature gating ──────────────────────────────────────────────
   Trakkr's model: stay logged in, tiles show "—" with inline "Upgrade",
   and the URL carries the feature: /app/upgrade?feature=sources.
   Otterly does the opposite — trial ends and everything locks.
   We follow Trakkr. ──────────────────────────────────────────────────── */

export type PlanId = "free" | "pro" | "team";

/* Launch pricing (founder, 24 Oct): one paid plan. List $29 a month or
   $290 a year; the first 100 customers get the founding price ($19 / $190)
   for as long as they stay subscribed. The founding price is a Polar
   discount applied at checkout (lib/billing.ts), so the list price stays
   the real price. "free" is no longer a plan we sell: it is the free first
   scan, with no weekly tracking. "team" stays defined for old rows only. */
export const PRICING = {
  monthly: 29,
  yearly: 290,
  founding: { monthly: 19, yearly: 190, spots: 100 },
} as const;

export type BillingInterval = "month" | "year";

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
    seats: 1,
    features: ["basic_report", "full_sources", "playbooks", "competitors"],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Track, measure, improve",
    /* Sold through Polar (lib/billing.ts). yearlyPrice = per month on the
       yearly plan, rounded down ($290 / 12). */
    price: PRICING.monthly,
    yearlyPrice: Math.floor(PRICING.yearly / 12),
    scansPerMonth: 100,
    fixesPerMonth: 999,
    contentPerMonth: 30,
    brands: 5,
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
  return PLANS.find((p) => p.id === id)!;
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
