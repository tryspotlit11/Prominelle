import Card from "@/components/ui/Card";
import {
  buildDashboardStats,
  getGapDomains,
} from "@/lib/app-dashboard";
import { listDashboardScans } from "@/lib/store";

export default async function SourcesPage() {
  const scans = await listDashboardScans();
  const stats = buildDashboardStats(scans);
  const gaps = getGapDomains(scans);

  return (
    <div className="grid gap-4">
      <Card variant="plate" className="p-5 sm:p-6">
        <p className="label-mono text-accent">intelligence / sources</p>
        <h1 className="mt-3 text-title-32 text-ink">Source and gap intelligence</h1>
        <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
          Competitor products treat citations and source health as their own
          layer. This section brings that same structure into ReachRadar using
          the report evidence we already collect.
        </p>
      </Card>

      <div className="grid gap-4 xl:grid-cols-12">
        <Card variant="plate" className="overflow-hidden xl:col-span-6">
          <div className="border-b border-hairline px-5 py-4">
            <p className="label-mono text-ink-faint">citation leaders</p>
            <h2 className="mt-2 text-title-24 text-ink">Most cited domains</h2>
          </div>

          <div className="grid gap-2 px-5 py-4">
            {stats.topDomains.map((domain) => (
              <div
                key={domain.domain}
                className="flex items-center justify-between border border-hairline px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-body-13 font-[590] text-ink">
                    {domain.domain}
                  </p>
                  <p className="label-mono mt-1 text-ink-faint">active source</p>
                </div>
                <p className="numeric text-body-13 text-ink-secondary">
                  {domain.citationCount}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card variant="plate" className="overflow-hidden xl:col-span-6">
          <div className="border-b border-hairline px-5 py-4">
            <p className="label-mono text-ink-faint">gap map</p>
            <h2 className="mt-2 text-title-24 text-ink">Domains we are missing</h2>
          </div>

          <div className="grid gap-2 px-5 py-4">
            {gaps.map((gap) => (
              <div
                key={gap.domain}
                className="flex items-center justify-between border border-hairline px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-body-13 font-[590] text-ink">
                    {gap.domain}
                  </p>
                  <p className="label-mono mt-1 text-ink-faint">gap pressure</p>
                </div>
                <p className="numeric text-body-13 text-ink-secondary">
                  {gap.citations}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
