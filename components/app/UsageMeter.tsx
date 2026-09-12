import type { Entitlements, Quota } from "@/lib/entitlements";
import { getPlan } from "@/lib/plans";

/* One meter, three rows. Unlimited renders as ∞ and never as a full bar —
   a maxed-out rail reads as "you are out" even when the plan has no cap. */

function Row({
  label,
  quota,
  upgradeHref,
}: {
  label: string;
  quota: Quota;
  upgradeHref?: string;
}) {
  const unlimited = quota.limit === null;
  const exhausted = !unlimited && (quota.remaining ?? 0) <= 0;
  const pct = unlimited
    ? 0
    : Math.min(100, (quota.used / Math.max(1, quota.limit ?? 1)) * 100);

  return (
    <div className="flex items-center gap-4 py-2.5">
      <span className="w-16 shrink-0 text-body-13 text-ink-muted">{label}</span>

      <span className="w-20 shrink-0 text-body-15 tabular-nums text-ink">
        {quota.used}
        <span className="text-ink-faint">
          {" / "}
          {unlimited ? "∞" : quota.limit}
        </span>
      </span>

      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-alt">
        {!unlimited && (
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              exhausted ? "bg-amber-500" : "bg-accent"
            }`}
            style={{ width: `${pct}%` }}
          />
        )}
      </div>

      {exhausted && upgradeHref && (
        <a
          href={upgradeHref}
          className="label-mono shrink-0 text-accent hover:underline"
        >
          upgrade
        </a>
      )}
    </div>
  );
}

export default function UsageMeter({
  entitlements,
  className = "",
}: {
  entitlements: Entitlements;
  className?: string;
}) {
  const plan = getPlan(entitlements.planId);
  const resets = new Date(entitlements.periodEnd).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });

  return (
    <div className={`rounded-card border border-hairline px-5 py-4 ${className}`}>
      <div className="flex items-baseline justify-between">
        <p className="label-mono text-ink-faint">this month</p>
        <p className="label-mono text-ink-faint">
          {plan.name} · resets {resets}
        </p>
      </div>

      <div className="mt-2 divide-y divide-hairline">
        <Row
          label="Scans"
          quota={entitlements.scans}
          upgradeHref="/app/upgrade?feature=basic_report"
        />
        <Row
          label="Fixes"
          quota={entitlements.fixes}
          upgradeHref="/app/upgrade?feature=playbooks"
        />
        <Row
          label="Brands"
          quota={entitlements.clients}
          upgradeHref="/app/upgrade?feature=competitors"
        />
      </div>
    </div>
  );
}
