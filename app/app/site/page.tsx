import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SiteCheck, { type SitePage } from "@/components/app/site/SiteCheck";
import { getCurrentUser } from "@/lib/auth";
import {
  getAuditSiteByDomain,
  getLatestFinishedRun,
  getLatestRun,
  getRunChecks,
  getRunPages,
  siteCheckState,
} from "@/lib/audit";
import { loadBrandReport } from "@/lib/brand-report";
import { listPromptFanOuts } from "@/lib/fan-outs";
import { getFocusBrand } from "@/lib/focus-brand";
import GoalMoves from "@/components/app/moves/GoalMoves";
import { loadImprove } from "@/lib/moves/load";
import { isoWeek } from "@/lib/moves/sync";
import { goalOf } from "@/lib/moves/types";

export const metadata: Metadata = { title: "Site check" };

/* "https://www.x.com/a/?q" → "x.com/a": one key per page. */
function pageKey(url: string) {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}`.toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

/* Site check — crawler access and page readiness in one place, for the
   brand every page shows. The newest finished check is shown; a stale or
   missing one starts on its own from the page. */
export default async function SitePageRoute() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const focus = await getFocusBrand();
  const domain = focus?.domain ?? null;
  const site = domain ? await getAuditSiteByDomain(user.id, domain) : null;

  const [latest, finished] = site ? await Promise.all([getLatestRun(site.id), getLatestFinishedRun(site.id)]) : [null, null];
  const [checks, rows, report, fanOuts, improve] = await Promise.all([
    finished ? getRunChecks(finished.id).then((r) => r.checks) : Promise.resolve([]),
    finished ? getRunPages(finished.id) : Promise.resolve([]),
    loadBrandReport(),
    site ? listPromptFanOuts(site.id) : Promise.resolve([]),
    loadImprove().catch(() => null),
  ]);

  /* Why a page matters: AI already cites it, or it is the page that answers
     a predicted AI search (AI searches page). */
  const cited = new Set((report?.model.citations ?? []).filter((c) => c.kind === "owned").map((c) => pageKey(c.url)));
  const answers = new Set(fanOuts.flatMap((f) => f.searches.filter((q) => q.matchedUrl).map((q) => pageKey(q.matchedUrl!))));
  const pages: SitePage[] = rows.map((p) => {
    const k = pageKey(p.url);
    const tags: string[] = [];
    if (cited.has(k)) tags.push("AI cites this page");
    if (answers.has(k)) tags.push("Answers an AI search");
    return { ...p, tags };
  });

  const fixes = (improve?.moves ?? []).filter((m) => goalOf(m) === "reach" && m.status !== "dismissed" && m.status !== "expired");
  const check = <SiteCheck domain={domain} run={finished} state={siteCheckState(latest)} checks={checks} pages={pages} />;
  if (fixes.length === 0) return check;
  return (
    <div className="flex flex-col gap-6">
      {check}
      <section className="flex flex-col gap-3">
        <h2 className="text-[15px] font-[550] text-ink">Fixes with a ready prompt</h2>
        <GoalMoves moves={fixes} week={isoWeek()} empty="" />
      </section>
    </div>
  );
}
