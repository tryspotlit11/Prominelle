/* AI agent messages this month (migration 030). Ask AI and a move's "Do it
   with AI" share one count; the plan sets the limit (lib/plans.ts
   agentMessages). A message is taken before the AI is asked and given back
   if it fails, so a customer only pays for real answers. */

import { getPlanId } from "@/lib/entitlements";
import { getPlan } from "@/lib/plans";
import { createAdminClient } from "@/lib/supabase/admin";

const month = () => new Date().toISOString().slice(0, 7) + "-01";

export interface AgentAllowance {
  ok: boolean;
  /** null = no limit */
  limit: number | null;
  /** null = no limit */
  left: number | null;
  /** shown when ok is false */
  message?: string;
}

/** Messages used this month (0 when the count can't be read). */
export async function agentMessagesUsed(userId: string): Promise<number> {
  const { data } = await createAdminClient().from("ai_usage").select("agent_messages").eq("user_id", userId).eq("month", month()).maybeSingle();
  return Number(data?.agent_messages ?? 0);
}

export async function takeAgentMessage(userId: string): Promise<AgentAllowance> {
  const plan = getPlan(await getPlanId(userId));
  const limit = plan.agentMessages;
  const { data, error } = await createAdminClient().rpc("take_agent_message", { p_user_id: userId, p_month: month(), p_limit: limit });
  if (error) {
    /* the count is broken, not the customer: answer, and say so in the logs */
    console.error("[ai-usage] could not count a message:", error.message);
    return { ok: true, limit, left: null };
  }
  const used = Number(data);
  if (used < 0) {
    return {
      ok: false,
      limit,
      left: 0,
      message: `You've used all ${limit} Ask AI messages this month. They reset on the 1st.${plan.id === "growth" ? "" : ` ${plan.id === "free" ? `Pro has ${getPlan("pro").agentMessages}` : `Growth has ${getPlan("growth").agentMessages}`} a month.`}`,
    };
  }
  return { ok: true, limit, left: limit === null ? null : Math.max(0, limit - used) };
}

export async function returnAgentMessage(userId: string): Promise<void> {
  const { error } = await createAdminClient().rpc("return_agent_message", { p_user_id: userId, p_month: month() });
  if (error) console.error("[ai-usage] could not return a message:", error.message);
}
