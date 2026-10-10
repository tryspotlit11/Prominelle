/* ── Plan / feature gating ──────────────────────────────────────────────
   Trakkr's model: stay logged in, tiles show "—" with inline "Upgrade",
   and the URL carries the feature: /app/upgrade?feature=sources.
   Otterly does the opposite — trial ends and everything locks.
   We follow Trakkr. ──────────────────────────────────────────────────── */

export type PlanId = "free" | "pro" | "team";

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  price: number | null;
  yearlyPrice: number | null;
  scansPerMonth: number | null;
  fixesPerMonth: number;
  brands: number;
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
    name: "Free",
    tagline: "See where you stand",
    price: 0,
    yearlyPrice: 0,
    /* Everyone gets everything that is real today (founder decision, 30
       Sep): no locks, no Pro prompts, until pricing is built. The only
       limit is a generous scan cap, because search credits are the one
       real cost; weekly re-checks count toward it. Sentiment, API,
       white-label and priority support aren't built, so they stay out. */
    scansPerMonth: 20,
    fixesPerMonth: 999,
    brands: 100,
    seats: 1,
    features: ["basic_report", "full_sources", "tracking", "playbooks", "competitors"],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Track, measure, improve",
    price: 29,
    yearlyPrice: 24,
    scansPerMonth: null,
    fixesPerMonth: 20,
    brands: 3,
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
    name: "Team",
    tagline: "Scale across brands",
    price: 79,
    yearlyPrice: 66,
    scansPerMonth: null,
    fixesPerMonth: 60,
    /* 20 = the agency target (1 agency = 20 clients). */
    brands: 20,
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
