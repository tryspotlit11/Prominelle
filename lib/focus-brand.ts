/* ── Focus brand ────────────────────────────────────────────────────────
   The one brand every brand page shows. Before this, "All brands" meant
   something different on each page: Visibility showed the latest scanned
   brand, Site audit the oldest brand, Recommendations every brand mixed
   together. A tester switching pages saw three different companies.

   Rule, used everywhere:
     1. the brand picked in the switcher (cookie), if it is this user's;
     2. otherwise the brand scanned most recently;
     3. otherwise the first brand.
   The switcher shows the same brand, so the screen never says "All brands"
   while showing one.
   ───────────────────────────────────────────────────────────────────── */

import { cache } from "react";
import { getActiveClientId } from "@/lib/active-client";
import { getCurrentUser } from "@/lib/auth";
import { listClientsShared, type Client } from "@/lib/clients";
import { createAdminClient } from "@/lib/supabase/admin";

export interface FocusBrand {
  client: Client | null;
  domain: string | null;
  /** true = picked in the switcher; false = chosen for the user. */
  picked: boolean;
}

export const getFocusBrand = cache(async (): Promise<FocusBrand | null> => {
  const user = await getCurrentUser();
  if (!user) return null;

  const [clients, activeId] = await Promise.all([listClientsShared(user.id), getActiveClientId()]);
  const picked = activeId ? clients.find((c) => c.id === activeId) : undefined;
  if (picked) return { client: picked, domain: picked.domain, picked: true };

  const { data } = await createAdminClient()
    .from("scans")
    .select("domain")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1);
  const latest = (data?.[0]?.domain as string | undefined) || null;
  const client = (latest ? clients.find((c) => c.domain === latest) : undefined) ?? clients[0] ?? null;
  return { client, domain: latest ?? client?.domain ?? null, picked: false };
});
