import Link from "next/link";
import Card from "@/components/ui/Card";
import { formatShortDate } from "@/lib/app-dashboard";
import { listDashboardScans } from "@/lib/store";

export default async function ReportsPage() {
  const scans = await listDashboardScans();

  return (
    <div className="grid gap-4">
      <Card variant="plate" className="p-5 sm:p-6">
        <p className="label-mono text-accent">intelligence / reports</p>
        <h1 className="mt-3 text-title-32 text-ink">Saved report library</h1>
        <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
          This section follows the competitor pattern of keeping the dashboard
          separate from the report archive. Overview lives on the dashboard;
          report review happens here.
        </p>
      </Card>

      <Card variant="plate" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="border-b border-hairline">
                {["brand", "category", "score", "rank", "saved", "action"].map(
                  (label) => (
                    <th
                      key={label}
                      className="label-mono px-5 py-3 text-left text-ink-faint"
                    >
                      {label}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {scans.map((scan) => (
                <tr key={scan.id} className="border-b border-hairline last:border-0">
                  <td className="px-5 py-3">
                    <p className="text-body-13 font-[590] text-ink">
                      {scan.businessName}
                    </p>
                    <p className="font-mono text-body-13 text-ink-muted">
                      {scan.domain}
                    </p>
                  </td>
                  <td className="px-5 py-3 text-body-13 text-ink-secondary">
                    {scan.category || "uncategorized"}
                  </td>
                  <td className="numeric px-5 py-3 text-body-13 text-ink">
                    {scan.score}
                  </td>
                  <td className="numeric px-5 py-3 text-body-13 text-ink-secondary">
                    #{scan.rank}/{scan.totalInCategory || 0}
                  </td>
                  <td className="px-5 py-3 text-body-13 text-ink-secondary">
                    {formatShortDate(scan.createdAt)}
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      href={`/report/${scan.id}`}
                      className="btn-ghost inline-block rounded-field px-3 py-2 text-body-13 font-[510]"
                    >
                      Open report
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
