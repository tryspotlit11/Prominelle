import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import MovesView from "@/components/app/moves/MovesView";
import { getCurrentUser } from "@/lib/auth";
import { getFocusBrand } from "@/lib/focus-brand";
import { listMoves } from "@/lib/moves/store";
import { loadBrandContext, syncMoves } from "@/lib/moves/sync";
import { defaultFacts } from "@/lib/moves/store";
import { trackingState } from "@/lib/tracking";
import { listPieces } from "@/lib/content/store";
import { getEntitlements } from "@/lib/entitlements";
import { startedPages, waitingItems } from "@/lib/moves/waiting";

export const metadata: Metadata = { title: "Recommendations" };
export const maxDuration = 60;

/* Improve · Recommendations — "What do I do to get named by AI?" Four tabs
   (Write content · Get listed · Join conversations · Fix AI's mistakes),
   each one ranked list from the brand's own answers, with a ready draft.
   For the brand every page shows (lib/focus-brand.ts). */
export default async function MovesPage({ searchParams }: { searchParams: Promise<{ thread?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in?next=/app/moves");
  const [focus, { thread }] = await Promise.all([getFocusBrand(), searchParams]);

  const header = (
    <PageHeader
      title="Recommendations"
      description="Start at the top. AI does the work, you approve it, and we check if it worked."
    />
  );

  const client = focus?.client ?? null;
  const ctx = client ? await loadBrandContext(user.id, client).catch(() => null) : null;
  const [moves, tracking, pieces, ent] = await Promise.all([
    client && ctx ? syncMoves(user.id, client, ctx).catch((err) => {
      console.error("[moves] sync failed:", err);
      return listMoves(user.id, client.domain).catch(() => []);
    }) : Promise.resolve([]),
    client ? trackingState(client).catch(() => null) : null,
    client ? listPieces(user.id, client.domain).catch(() => []) : [],
    getEntitlements(user.id).catch(() => null),
  ]);
  const brand = client?.brand?.brandName || client?.brandName || client?.displayName || focus?.domain || "your brand";

  return (
    <div className="flex flex-col gap-6">
      {header}
      <MovesView
        brand={brand}
        domain={client?.domain ?? ""}
        moves={moves}
        facts={ctx?.facts ?? defaultFacts(client)}
        factsSaved={ctx?.factsSaved ?? false}
        hasScan={Boolean(ctx)}
        tracking={tracking}
        waiting={waitingItems(moves, pieces)}
        started={startedPages(pieces)}
        pagesLeft={ent?.content.remaining ?? null}
        thread={typeof thread === "string" ? thread : null}
      />
    </div>
  );
}
