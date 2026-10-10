import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/app/PageHeader";
import Hint from "@/components/app/features/Hint";
import { FOCUS, Stat, StatGrid } from "@/components/app/features/ui";
import Favicon from "@/components/home/Favicon";
import { getCurrentUser } from "@/lib/auth";
import { getClient } from "@/lib/clients";
import { listRecommendations } from "@/lib/recommendations";
import { getScan } from "@/lib/store";
import OutcomeRecord from "@/components/app/OutcomeRecord";

/* One brand's results — the record an agency can forward to its client. */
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
    <div className="flex flex-col gap-6">
      {/* The breadcrumb sits outside PageHeader: its eyebrow renders inside a
          <p>, which can't contain a <nav>. */}
      <div className="flex flex-col gap-2">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-body-13 text-ink-muted">
            <li>
              <Link
                href="/app/clients"
                className={`-mx-1 inline-flex min-h-9 items-center rounded-[6px] px-1 text-ink-secondary underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline ${FOCUS}`}
              >
                Brands
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="inline-flex items-center gap-2">
              <Favicon domain={client.domain} size={16} />
              {client.domain}
            </li>
          </ol>
        </nav>
        <PageHeader
          title={`Results for ${brandLabel}`}
          description="Every finished fix for this brand, with its before-and-after scores and run-to-run spread. We record what changed; we don't claim what caused it."
        />
      </div>

      {entries.length > 0 && (
        <StatGrid label={`Summary for ${brandLabel}`}>
          <Stat label="Fixes done" value={entries.length} />
          <Stat
            label="Total score change"
            value={formatNetDelta(entries)}
            hint={
              <Hint
                label="About the total score change"
                text="The before-to-after score changes of these fixes, added together. Scores vary between runs, so treat small totals with care."
              />
            }
          />
          <Stat
            label="First fix"
            value={
              <span className="text-title-20">
                {formatDate(entries[entries.length - 1]?.recommendation.completedAt)}
              </span>
            }
          />
          <Stat
            label="Latest fix"
            value={
              <span className="text-title-20">
                {formatDate(entries[0]?.recommendation.completedAt)}
              </span>
            }
          />
        </StatGrid>
      )}

      <OutcomeRecord entries={entries} />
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
