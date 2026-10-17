/* ── Entitlements ────────────────────────────────────────────────────────
   One resolved answer to "what may this identity do?".

   Replaces getFixUsage() and the two places that hardcoded `"free"`.
   Every gate in the app reads this one object — a second source of truth
   is how a paying user ends up metered at the free limit, which is exactly
   what happened before profiles.plan existed.
   ───────────────────────────────────────────────────────────────────── */

import { createAdminClient } from "@/lib/supabase/admin";
import {
  getPlan,
  canAccess,
  upgradeUrl,
  FEATURES,
  type PlanId,
  type FeatureKey,
} from "@/lib/plans";

export interface Quota {
  used: number;
  /** null = unlimited */
  limit: number | null;
  /** null = unlimited */
  remaining: number | null;
}

export interface Entitlements {
  planId: PlanId;
  scans: Quota;
  fixes: Quota;
  clients: Quota;
  /** pages written or improved this month (Content) */
  content: Quota;
  features: Record<FeatureKey, boolean>;
  periodStart: string;
  periodEnd: string;
}

export type GateAction = "scan" | "fix" | "add_client" | "content";

export interface GateAllowed {
  ok: true;
}
export interface GateDenied {
  ok: false;
  reason: string;
  upgradeUrl: string;
}

/** Calendar-month window. Returned on the entitlement so the UI can render
    "resets 1 Oct" — a quota with no visible reset date reads as a wall. */
function currentPeriod(): { start: Date; end: Date } {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);

  return { start, end };
}

function quota(used: number, limit: number | null): Quota {
  if (limit === null) return { used, limit: null, remaining: null };
  return { used, limit, remaining: Math.max(0, limit - used) };
}

export async function getPlanId(userId: string): Promise<PlanId> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", userId)
    .single();

  const plan = data?.plan as PlanId | undefined;
  return plan === "pro" || plan === "team" ? plan : "free";
}

export async function getEntitlements(userId: string): Promise<Entitlements> {
  const supabase = createAdminClient();
  const { start, end } = currentPeriod();
  const periodStart = start.toISOString();

  const planId = await getPlanId(userId);
  const plan = getPlan(planId);

  const [scanRes, fixRes, clientRes, contentRes] = await Promise.all([
    supabase
      .from("scans")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", periodStart),
    supabase
      .from("recommendations")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "done")
      .gte("completed_at", periodStart),
    supabase
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", userId)
      .neq("status", "archived"),
    supabase
      .from("content_pieces")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", userId)
      .gte("created_at", periodStart),
  ]);

  const features = {} as Record<FeatureKey, boolean>;
  for (const key of Object.keys(FEATURES) as FeatureKey[]) {
    features[key] = canAccess(planId, key);
  }

  return {
    planId,
    scans: quota(scanRes.count ?? 0, plan.scansPerMonth),
    fixes: quota(fixRes.count ?? 0, plan.fixesPerMonth),
    clients: quota(clientRes.count ?? 0, plan.brands),
    content: quota(contentRes.count ?? 0, plan.contentPerMonth),
    features,
    periodStart,
    periodEnd: end.toISOString(),
  };
}

const GATE_COPY: Record<
  GateAction,
  { feature: FeatureKey; noun: string }
> = {
  scan: { feature: "basic_report", noun: "scans" },
  fix: { feature: "playbooks", noun: "fixes" },
  add_client: { feature: "competitors", noun: "brands" },
  content: { feature: "basic_report", noun: "content pieces" },
};

export async function assertCan(
  userId: string,
  action: GateAction,
  ent?: Entitlements,
): Promise<GateAllowed | GateDenied> {
  const e = ent ?? (await getEntitlements(userId));
  const { feature, noun } = GATE_COPY[action];

  const q =
    action === "scan" ? e.scans : action === "fix" ? e.fixes : action === "content" ? e.content : e.clients;

  if (q.limit === null || q.remaining === null || q.remaining > 0) {
    return { ok: true };
  }

  return {
    ok: false,
    reason: `You've used all ${q.limit} ${noun} on the ${getPlan(e.planId).name} plan this month.`,
    upgradeUrl: upgradeUrl(feature),
  };
}
