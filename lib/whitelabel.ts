import { createAdminClient } from "@/lib/supabase/admin";
import { canAccess } from "@/lib/plans";
import type { PlanId } from "@/lib/plans";

export interface WhitelabelConfig {
  name: string;
  logo: string | null;
  color: string | null;
}

export async function getWhitelabelForUser(
  userId: string,
): Promise<WhitelabelConfig | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("profiles")
    .select("plan, whitelabel_name, whitelabel_logo, whitelabel_color")
    .eq("id", userId)
    .single();

  if (!data) return null;

  const planId: PlanId = (data.plan as PlanId) || "free";
  if (!canAccess(planId, "whitelabel")) return null;
  if (!data.whitelabel_name) return null;

  return {
    name: data.whitelabel_name,
    logo: data.whitelabel_logo || null,
    color: data.whitelabel_color || null,
  };
}

export async function updateWhitelabel(
  userId: string,
  patch: Partial<WhitelabelConfig>,
): Promise<boolean> {
  const supabase = createAdminClient();
  const row: Record<string, unknown> = {};

  if (patch.name !== undefined) row.whitelabel_name = patch.name || null;
  if (patch.logo !== undefined) row.whitelabel_logo = patch.logo || null;
  if (patch.color !== undefined) row.whitelabel_color = patch.color || null;

  if (Object.keys(row).length === 0) return true;

  const { error } = await supabase
    .from("profiles")
    .update(row)
    .eq("id", userId);

  return !error;
}
