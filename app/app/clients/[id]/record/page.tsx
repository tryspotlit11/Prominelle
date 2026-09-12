import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import Card from "@/components/ui/Card";
import { getCurrentUser } from "@/lib/auth";
import { getClient } from "@/lib/clients";
import { listRecommendations } from "@/lib/recommendations";
import { getScan } from "@/lib/store";
import OutcomeRecord from "@/components/app/OutcomeRecord";

export default async function ClientRecordPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const { id } = await params;
  const client = await getClient(id, user.id);
  if (!client) notFound();

  const completed = await listRecommendations(
    user.id,
    client.domain,
    ["done"],
  );

  const entries = await Promise.all(
    completed.map(async (rec) => {
      const [beforeScan, afterScan] = await Promise.all([
        rec.scanIdBefore ? getScan(rec.scanIdBefore) : null,
        rec.scanIdAfter ? getScan(rec.scanIdAfter) : null,
      ]);
      return { recommendation: rec, beforeScan, afterScan };
    }),
  );

  const brandLabel =
    client.displayName || client.brandName || client.domain;

  return (
    <div className="grid gap-4">
      <Card variant="plate" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="label-mono text-accent">
              <Link
                href="/app/clients"
                className="transition-colors hover:text-accent-hover"
              >
                your brands
              </Link>
              {" / "}
              {brandLabel}
            </p>
            <h1 className="mt-3 text-title-32 text-ink">Outcome record</h1>
            <p className="mt-3 max-w-3xl text-body-15 text-ink-secondary">
              Every completed fix for {brandLabel}, with its before/after
              measurement and run-to-run spread. Forward this to your client as
              evidence of work done.
            </p>
            <p className="mt-2 text-body-13 text-ink-faint">
              We record what changed. We don&apos;t claim what caused it.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              href={`/app/clients`}
              className="btn-ghost px-3.5 py-2 text-body-13 font-[510]"
            >
              Back to portfolio
            </Link>
          </div>
        </div>
      </Card>

      {/* Summary strip */}
      {entries.length > 0 && (
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-hairline bg-hairline sm:grid-cols-4">
          <SummaryCell
            label="fixes completed"
            value={String(entries.length)}
          />
          <SummaryCell
            label="net score change"
            value={formatNetDelta(entries)}
          />
          <SummaryCell
            label="first fix"
            value={formatDate(
              entries[entries.length - 1]?.recommendation.completedAt,
            )}
          />
          <SummaryCell
            label="latest fix"
            value={formatDate(entries[0]?.recommendation.completedAt)}
          />
        </div>
      )}

      <OutcomeRecord entries={entries} />
    </div>
  );
}

function SummaryCell({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="bg-bg px-4 py-3">
      <p className="label-mono text-ink-faint">{label}</p>
      <p className="mt-1 text-body-15 font-[590] tabular-nums text-ink">
        {value}
      </p>
    </div>
  );
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatNetDelta(
  entries: {
    recommendation: { scoreBefore: number | null; scoreAfter: number | null };
  }[],
): string {
  let total = 0;
  let hasAny = false;
  for (const e of entries) {
    if (e.recommendation.scoreBefore != null && e.recommendation.scoreAfter != null) {
      total += e.recommendation.scoreAfter - e.recommendation.scoreBefore;
      hasAny = true;
    }
  }
  if (!hasAny) return "—";
  return `${total > 0 ? "+" : ""}${total}`;
}
