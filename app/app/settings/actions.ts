"use server";

import { revalidatePath } from "next/cache";
import type { AuthActionState } from "@/components/auth/action-state";
import { getCurrentUser } from "@/lib/auth";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";

/* Settings → Profile: change the display name. Written with the user's own
   session, so RLS ("profiles are ownable") decides; the plan column is
   guarded by its own trigger (migration 018). */
export async function updateNameAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "Sign in again to change your name." };

  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  if (!name) return { status: "error", message: "Enter your name." };
  if (name.length > 80) return { status: "error", message: "Use up to 80 characters." };

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("profiles").update({ full_name: name }).eq("id", user.id);
  if (error) return { status: "error", message: "Couldn't save your name. Please try again." };

  /* The sidebar's account menu shows the name on every app page. */
  revalidatePath("/app", "layout");
  return { status: "success", message: "Saved." };
}
