import Link from "next/link";
import Card from "@/components/ui/Card";
import { listSavedScans } from "@/lib/store";

export default async function DashboardPage() {
  const scans = await listSavedScans();

  return (
    <div className="grid gap-4">
      <Card variant="plate" className="p-5 sm:p-6">
        <p className="label-mono text-accent">dashboard / saved reports</p>
        <h1 className="mt-3 text-title-32 text-ink">Your owned ReachRadar scans</h1>
        <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
          This is the protected foundation for the full app. Today it handles account access and saved reports. Next we can build tracking, deeper insights, and the richer dashboard layers on top of it.
        </p>
      </Card>

      {scans.length === 0 ? (
        <Card variant="plate" className="p-5 sm:p-6">
          <p className="label-mono text-ink-faint">no reports yet</p>
          <h2 className="mt-3 text-title-24 text-ink">Run your first scan</h2>
          <p className="mt-2 max-w-2xl text-body-15 text-ink-secondary">
            Public scans created on this device can attach automatically after sign-up. Fresh scans still start from the home page.
          </p>
          <Link
            href="/#checker"
            className="btn-primary mt-6 inline-block rounded-field px-4 py-3 text-body-15 font-[590]"
          >
            Run a scan
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {scans.map((scan) => (
            <Card key={scan.id} variant="plate" className="p-5">
              <p className="label-mono text-ink-faint">{scan.category || "uncategorized"}</p>
              <h2 className="mt-3 text-title-20 text-ink">{scan.businessName}</h2>
              <p className="mt-1 font-mono text-body-13 text-ink-muted">{scan.domain}</p>

              <div className="mt-5 grid grid-cols-3 gap-2 border border-hairline bg-surface-alt p-3">
                <div>
                  <p className="label-mono text-ink-faint">score</p>
                  <p className="numeric mt-1 text-title-20 text-ink">{scan.score}</p>
                </div>
                <div>
                  <p className="label-mono text-ink-faint">rank</p>
                  <p className="numeric mt-1 text-title-20 text-ink">
                    {scan.rank}/{scan.totalInCategory || 0}
                  </p>
                </div>
                <div>
                  <p className="label-mono text-ink-faint">saved</p>
                  <p className="mt-1 text-body-13 text-ink-secondary">
                    {new Intl.DateTimeFormat("en-US", {
                      month: "short",
                      day: "numeric",
                    }).format(new Date(scan.createdAt))}
                  </p>
                </div>
              </div>

              <Link
                href={`/report/${scan.id}`}
                className="btn-ghost mt-5 inline-block rounded-field px-4 py-3 text-body-13 font-[510]"
              >
                Open report
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
