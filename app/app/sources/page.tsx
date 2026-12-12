import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/app/PageHeader";
import BrandHeader from "@/components/app/report/BrandHeader";
import Card from "@/components/app/report/Card";
import CitationChanges from "@/components/app/report/CitationChanges";
import Kpi from "@/components/app/report/Kpi";
import { CitationRank, ContentTypes, citationRank } from "@/components/app/report/SourceInsights";
import SourcesTable from "@/components/app/report/SourcesTable";
import Verdict from "@/components/app/report/Verdict";
import TrendChart from "@/components/app/report/charts/TrendChart";
import { colorMap } from "@/components/app/report/palette";
import { BTN_PRIMARY, EmptyState, LINK } from "@/components/app/features/ui";
import { loadBrandReport } from "@/lib/brand-report";
import { isGap } from "@/lib/report-metrics";

export const metadata: Metadata = { title: "Sources" };

/* Visibility · Sources — "Where does AI read, and where am I missing?"
   What kinds of site AI trusts and who leads each kind, where your own site
   ranks among them, every site and page (with the filters that are really
   actions), the gaps best-first, and what moved since the last scan. */
export default async function SourcesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const report = await loadBrandReport(params);

  if (!report) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Sources" description="The web pages AI answers are built from, and the ones that don't mention your brand yet." />
        <EmptyState
          title="No sources yet"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run your first scan
            </Link>
          }
        >
          When a scan runs, we record every page the AI answers cited. They show
          here, typed, so you can see exactly where to get listed.
        </EmptyState>
      </div>
    );
  }

  const { model } = report;
  const others = model.domains.filter((d) => d.kind !== "owned" && d.kind !== "competitor");
  const onYourSide = others.filter((d) => d.mentionsYou).length;
  const gaps = model.domains.filter(isGap).sort((a, b) => b.gapScore - a.gapScore);
  const rank = citationRank(model.domains);

  /* The five most-read sites (plus yours, if AI reads it), share of each
     scan's citations: which sources AI leans on more or less over time. */
  const own = model.domains.find((d) => d.kind === "owned");
  const topSites = model.domains.filter((d) => d.kind !== "owned").slice(0, 5);
  const siteLines = own ? [own, ...topSites] : topSites;
  const siteColors = colorMap(siteLines.map((d) => d.domain));
  const top10 = others.slice(0, 10);
  const top10Missing = top10.filter((d) => !d.mentionsYou).length;
  const prompts = Object.fromEntries(model.prompts.map((p) => [p.key, p.question]));
  const tab = params.tab === "gaps" || params.tab === "pages" ? params.tab : "domains";
  const sideShare = others.length ? onYourSide / others.length : 0;

  return (
    <div className="flex flex-col gap-6">
      <BrandHeader report={report} page="Sources" />

      <Verdict
        tone={sideShare >= 0.6 ? "good" : sideShare >= 0.3 ? "mid" : "bad"}
        badge={rank.place ? `#${rank.place}` : `${onYourSide}`}
        badgeSub={rank.place ? `of ${rank.of}` : `of ${others.length}`}
        headline={
          <>
            AI read {model.citations.length} pages on {model.domains.length} sites.{" "}
            {top10Missing === 0 ? "The top sites all mention you." : `${top10Missing} of the top ${top10.length} don't mention you.`}
          </>
        }
        sub={
          gaps[0] ? (
            <>
              Biggest gap: <span className="text-ink">{gaps[0].domain}</span>, cited {gaps[0].cited} {gaps[0].cited === 1 ? "time" : "times"} across {gaps[0].prompts}{" "}
              {gaps[0].prompts === 1 ? "prompt" : "prompts"}.{" "}
              <Link href="/app/sources?tab=gaps" className={LINK}>
                See every gap
              </Link>
            </>
          ) : (
            <>No gaps: every cited site already mentions you.</>
          )
        }
      />

      <div className="rr-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Pages cited" hint="Distinct web pages the AI answers in this range were built from." value={model.citations.length} unit={`· ${model.totalCitations} citations`} />
        <Kpi label="Sites" hint="Distinct websites behind those pages." value={model.domains.length} />
        <Kpi
          label="Sites on your side"
          hint="Cited websites (not counting your own or a rival's) where your brand appears. Being on the sites AI already trusts is the most direct way into its answers."
          value={onYourSide}
          unit={`of ${others.length}`}
        />
        <Kpi
          label="Your citation rank"
          hint="Where your own website ranks among every site AI cited, by how often it was cited."
          value={rank.place}
          prefix="#"
          unit={rank.place ? `of ${rank.of} sites` : "not cited yet"}
        />
      </div>

      <Card
        id="sites-trend"
        title="Most-read sites over time"
        hint="Each site's share of the citations in every scan. A rising line is a site AI leans on more; your own site is highlighted when AI reads it."
        description="Which websites AI relies on, scan by scan."
        bodyClassName="pt-3"
      >
        <TrendChart
          unit="Share of citations"
          dates={model.trend.map((p) => p.date)}
          series={siteLines.map((d) => ({
            name: d.domain,
            domain: d.domain,
            isYou: d.kind === "owned",
            color: siteColors[d.domain],
            values: model.trend.map((p) => p.sites[d.domain] ?? 0),
          }))}
        />
      </Card>

      <div className="rr-stagger grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card id="content-types" title="What AI reads" hint="Citations grouped by kind of site, with the most-cited sites of each kind. The kind tells you how to get on it.">
          <ContentTypes domains={model.domains} total={model.totalCitations} />
        </Card>
        <Card id="citation-rank" title="Your citation rank" hint="Your own website among every site AI cited, by citations. The top five are shown above you." bodyClassName="pb-2">
          <CitationRank domains={model.domains} yourDomain={model.you.domain} />
        </Card>
      </div>

      <SourcesTable
        domains={model.domains}
        pages={model.citations}
        prompts={prompts}
        initialTab={tab}
      />

      <Card
        id="citation-changes"
        title="What moved"
        hint="Sites AI leaned on more, less, or not at all compared with the previous scan."
        description={model.changedSince ? `Since the scan on ${new Date(model.changedSince).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}` : undefined}
      >
        {model.changes ? (
          <CitationChanges changes={model.changes} limit={10} full />
        ) : (
          <p className="px-5 pb-6 pt-1 text-body-13 text-ink-muted sm:px-6">
            Movement appears after the second scan of this brand. Turn on weekly{" "}
            <Link href="/app/schedule" className={LINK}>
              tracking
            </Link>{" "}
            to see it every week.
          </p>
        )}
      </Card>
    </div>
  );
}
