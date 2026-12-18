/* ── One loader for every Improve page (18 Dec) ────────────────────────
   This week, Get listed, Facts, Content, Site check and Ask AI all need
   the same thing: the focus brand, its tracking context and its moves.
   `cache` makes one sync per request even when a page asks twice. */

import { cache } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getFocusBrand } from "@/lib/focus-brand";
import { listMoves } from "./store";
import { loadBrandContext, syncMoves, type BrandContext } from "./sync";
import type { Move } from "./types";
import type { Client } from "@/lib/clients";

export interface ImproveData {
  userId: string;
  client: Client | null;
  ctx: BrandContext | null;
  moves: Move[];
  brand: string;
  domain: string;
}

export const loadImprove = cache(async (): Promise<ImproveData | null> => {
  const user = await getCurrentUser();
  if (!user) return null;
  const focus = await getFocusBrand();
  const client = focus?.client ?? null;
  const ctx = client ? await loadBrandContext(user.id, client).catch(() => null) : null;
  const moves =
    client && ctx
      ? await syncMoves(user.id, client, ctx).catch((err) => {
          console.error("[moves] sync failed:", err);
          return listMoves(user.id, client.domain).catch(() => []);
        })
      : [];
  const brand = client?.brand?.brandName || client?.brandName || client?.displayName || focus?.domain || "your brand";
  return { userId: user.id, client, ctx, moves, brand, domain: client?.domain ?? "" };
});
