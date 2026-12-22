import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import MovesView from "@/components/app/moves/MovesView";
import { getCurrentUser } from "@/lib/auth";
import { getFocusBrand } from "@/lib/focus-brand";
import { getGscConnection, gscEnabled } from "@/lib/gsc";
import { LIBRARY_MIN, loadLibrary } from "@/lib/moves/library";
import { listHubLogs, listMoves } from "@/lib/moves/store";
import { isoWeek, loadBrandContext, picksFor, syncMoves } from "@/lib/moves/sync";
import { defaultFacts } from "@/lib/moves/store";
import { trackingState } from "@/lib/tracking";

export const metadata: Metadata = { title: "This week" };
export const maxDuration = 60;

/* Improve · This week — "What do I do this week to get named by ChatGPT?"
   Three moves from the brand's own tracking data, each with a ready draft
   and a receipt. For the brand every page shows (lib/focus-brand.ts).
   SaaS-only (16 Dec): the agency "All brands" queue (?view=all) is gone;
   the page always shows the brand in the switcher. */
export default async function MovesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in?next=/app/moves");
  const focus = await getFocusBrand();

  const header = (
    <PageHeader
      title="This week"
      description="Your plan to get named by ChatGPT: this week's 3 moves, each drafted. You ship them; the scans give each one a receipt."
    />
  );

  const client = focus?.client ?? null;
  const ctx = client ? await loadBrandContext(user.id, client).catch(() => null) : null;
  const [moves, library, hubLogs, picks, gsc, tracking] = await Promise.all([
    client && ctx ? syncMoves(user.id, client, ctx).catch((err) => {
      console.error("[moves] sync failed:", err);
      return listMoves(user.id, client.domain).catch(() => []);
    }) : Promise.resolve([]),
    loadLibrary(),
    client ? listHubLogs(user.id, client.domain).catch(() => []) : Promise.resolve([]),
    picksFor(user.id),
    getGscConnection(user.id).catch(() => null),
    client ? trackingState(client).catch(() => null) : null,
  ]);
  /* Monday 00:00 UTC of this ISO week */
  const now = new Date();
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - ((now.getUTCDay() + 6) % 7)));
  const weekStart = monday.toISOString();
  const brand = client?.brand?.brandName || client?.brandName || client?.displayName || focus?.domain || "your brand";

  return (
    <div className="flex flex-col gap-6">
      {header}
      <MovesView
        brand={brand}
        domain={client?.domain ?? ""}
        week={isoWeek()}
        weekStart={weekStart}
        moves={moves}
        facts={ctx?.facts ?? defaultFacts(client)}
        factsSaved={ctx?.factsSaved ?? false}
        library={library}
        libraryMin={LIBRARY_MIN}
        hubLogs={hubLogs}
        picks={picks}
        free={picks < 3}
        named={ctx ? ctx.model.prompts.filter((p) => p.named > 0).length : 0}
        tracked={ctx?.model.promptCount ?? 0}
        scansThisWeek={ctx ? ctx.model.timeline.filter((t) => t.date >= weekStart).length : 0}
        hasScan={Boolean(ctx)}
        tracking={tracking}
        gscConnected={Boolean(gsc)}
        gscAvailable={gscEnabled()}
      />
    </div>
  );
}
