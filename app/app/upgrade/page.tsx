import { FEATURES, type FeatureKey } from "@/lib/plans";
import EarlyAccessButton from "@/components/ui/EarlyAccessButton";
import Link from "next/link";

/* /app/upgrade?feature=X
   User landed here from a locked tile in the dashboard or a report.
   They are authenticated (enforced by /app layout).
   Goal: show them what the feature does, let them register interest. */

export default async function EarlyAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ feature?: string }>;
}) {
  const { feature: featureParam } = await searchParams;
  const feature =
    featureParam && featureParam in FEATURES
      ? FEATURES[featureParam as FeatureKey]
      : null;

  /* All coming-soon features — shown when no specific feature is in the URL */
  const ALL_COMING: FeatureKey[] = [
    "tracking",
    "sentiment",
    "playbooks",
    "full_sources",
    "competitors",
    "api",
  ];

  return (
    <div className="mx-auto max-w-xl">
      {feature ? (
        /* ── Single-feature focus ─────────────────────────────────────── */
        <div className="border border-hairline">
          <div className="border-b border-hairline px-6 py-6">
            <p className="label-mono text-accent">coming soon</p>
            <h1 className="mt-2 text-title-32 text-ink">{feature.label}</h1>
            <p className="mt-2 text-body-15 text-ink-secondary">
              {feature.description}
            </p>
          </div>

          <div className="px-6 py-5">
            <p className="text-body-13 text-ink-muted">
              This feature isn&apos;t live yet. Click below and we&apos;ll
              message you the day it ships.
            </p>
            <div className="mt-5 flex items-center gap-4">
              <EarlyAccessButton
                feature={featureParam ?? "unknown"}
                className="btn-primary px-5 py-2.5 text-body-13 font-[590] !text-action-ink"
              />
              <Link
                href="/app"
                className="text-body-13 text-ink-muted transition-colors hover:text-ink"
              >
                Back to dashboard
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* ── All coming features ──────────────────────────────────────── */
        <div className="flex flex-col gap-4">
          <div className="border border-hairline px-6 py-5">
            <p className="label-mono text-accent">in development</p>
            <h1 className="mt-2 text-title-32 text-ink">What&apos;s coming</h1>
            <p className="mt-2 text-body-15 text-ink-secondary">
              Click &quot;notify me&quot; next to anything you want — it helps
              us decide what to build first.
            </p>
          </div>

          <div className="flex flex-col border border-hairline">
            {ALL_COMING.map((key) => {
              const f = FEATURES[key];
              return (
                <div
                  key={key}
                  className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="text-body-13 font-[590] text-ink">{f.label}</p>
                    <p className="mt-0.5 text-body-13 text-ink-muted">
                      {f.description}
                    </p>
                  </div>
                  <EarlyAccessButton feature={key} className="shrink-0" />
                </div>
              );
            })}
          </div>

          <Link
            href="/app"
            className="text-center text-body-13 text-ink-muted transition-colors hover:text-ink"
          >
            ← Back to dashboard
          </Link>
        </div>
      )}
    </div>
  );
}
