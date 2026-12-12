import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import MovesView from "@/components/app/moves/MovesView";
import AllBrandsQueue from "@/components/app/moves/AllBrandsQueue";
import { BTN_QUIET } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { listClientsShared } from "@/lib/clients";
import { getFocusBrand } from "@/lib/focus-brand";
import { LIBRARY_MIN, loadLibrary } from "@/lib/moves/library";
import { lostPrompts } from "@/lib/moves/rules";
import { listHubLogs, listMoves } from "@/lib/moves/store";
import { isoWeek, loadBrandContext, picksFor, syncMoves } from "@/lib/moves/sync";
import { defaultFacts } from "@/lib/moves/store";

export const metadata: Metadata = { title: "This week" };
export const maxDuration = 60;

/* Improve · This week — "What do I do this week to get named by ChatGPT?"
   Three moves from the brand's own tracking data, each with a ready draft
   and a receipt. For the brand every page shows (lib/focus-brand.ts).
   ?view=all: every brand's moves in one queue, grouped by kind (agencies). */
export default async function MovesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in?next=/app/moves");
  const params = await searchParams;
  const [focus, clients] = await Promise.all([getFocusBrand(), listClientsShared(user.id)]);
  const multi = clients.length > 1;

  const header = (
    <PageHeader
      title="This week"
      description="Your plan to get named by ChatGPT: big moves, quick wins and wrong facts, each drafted. You ship them; the scans give each one a receipt."
      actions={
        multi ? (
          <Link href={params.view === "all" ? "/app/moves" : "/app/moves?view=all"} className={BTN_QUIET}>
            {params.view === "all" ? "This brand" : "All brands"}
          </Link>
        ) : null
      }
    />
  );

  if (params.view === "all" && multi) {
    const all = await listMoves(user.id);
    return (
      <div className="flex flex-col gap-6">
        {header}
        <AllBrandsQueue moves={all} week={isoWeek()} clients={clients.map((c) => ({ domain: c.domain, name: c.brandName || c.displayName || c.domain }))} />
      </div>
    );
  }

  const client = focus?.client ?? null;
  const ctx = client ? await loadBrandContext(user.id, client).catch(() => null) : null;
  const [moves, library, hubLogs, picks] = await Promise.all([
    client && ctx ? syncMoves(user.id, client, ctx).catch((err) => {
      console.error("[moves] sync failed:", err);
      return listMoves(user.id, client.domain).catch(() => []);
    }) : Promise.resolve([]),
    loadLibrary(),
    client ? listHubLogs(user.id, client.domain).catch(() => []) : Promise.resolve([]),
    picksFor(user.id),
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
        lost={ctx ? lostPrompts(ctx.model).length : 0}
        tracked={ctx?.model.prompts.length ?? 0}
        scansThisWeek={ctx ? ctx.model.timeline.filter((t) => t.date >= weekStart).length : 0}
        hasScan={Boolean(ctx)}
      />
    </div>
  );
}
