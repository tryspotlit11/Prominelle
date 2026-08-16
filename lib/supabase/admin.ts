import { createClient } from "@supabase/supabase-js";
import {
  getSupabasePublishableKey,
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
} from "./config";

export function createAdminClient() {
  const key = getSupabaseServiceRoleKey() ?? getSupabasePublishableKey();

  return createClient(getSupabaseUrl(), key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function hasServiceRole() {
  return Boolean(getSupabaseServiceRoleKey());
}
