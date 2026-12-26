import type { Entitlements, Quota } from "@/lib/entitlements";
import { getPlan } from "@/lib/plans";
import { focusRing } from "@/components/app/shell/styles";

/* One meter, three rows. A plan with no cap says "No limit" and never shows
   a full bar — a maxed-out rail reads as "you are out" even when it isn't.
   The numbers are the message; the bar is decoration and hidden from
   assistive tech. A reached limit is said in words, not only in colour. */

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
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-2.5">
      <span className="w-28 shrink-0 text-body-13 text-ink-secondary">{label}</span>

      <span className="numeric min-w-[5.5rem] shrink-0 text-body-13 text-ink">
        {unlimited ? (
          <>
            {quota.used} <span className="text-ink-muted">used · no limit</span>
          </>
        ) : (
          <>
            {quota.used} <span className="text-ink-muted">of {quota.limit}</span>
          </>
        )}
      </span>

      <div
        aria-hidden
        className="h-1.5 min-w-[4rem] flex-1 overflow-hidden rounded-full bg-white/[0.06]"
      >
        {!unlimited && (
          <div
            className={`h-full rounded-full ${exhausted ? "bg-danger" : "bg-accent"}`}
            style={{ width: `${pct}%` }}
          />
        )}
      </div>

      {exhausted && (
        <span className="flex shrink-0 items-center gap-2 text-body-13">
          <span className="text-danger">Limit reached</span>
          {upgradeHref && (
            <a
              href={upgradeHref}
              className={`inline-flex min-h-9 items-center rounded-md px-1 font-[500] text-accent transition-colors duration-150 hover:text-accent-hover ${focusRing}`}
            >
              See options
            </a>
          )}
        </span>
      )}
    </div>
  );
}

export default function UsageMeter({
  entitlements,
  extra = [],
  className = "",
  heading,
}: {
  entitlements: Entitlements;
  /** more rows above the standard ones: questions, agent messages */
  extra?: { label: string; quota: Quota; href: string }[];
  className?: string;
  /** Renders the title as an h2 (for pages that need it in the outline). */
  heading?: string;
}) {
  const plan = getPlan(entitlements.planId);
  const resets = new Date(entitlements.periodEnd).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });

  return (
    <div
      className={`rounded-[16px] border border-white/[0.07] bg-white/[0.02] px-5 py-4 ${className}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        {heading ? (
          <h2 className="text-body-15 font-[550] text-ink">{heading}</h2>
        ) : (
          <p className="text-body-15 font-[550] text-ink">This month</p>
        )}
        <p className="text-body-13 text-ink-muted">
          {plan.name} plan · resets {resets}
        </p>
      </div>

      <div className="mt-2 divide-y divide-white/[0.06]">
        {extra.map((r) => (
          <Row key={r.label} label={r.label} quota={r.quota} upgradeHref={r.href} />
        ))}
        <Row
          label="Scans"
          quota={entitlements.scans}
          upgradeHref="/app/upgrade?feature=basic_report"
        />
        <Row
          label="Articles"
          quota={entitlements.content}
          upgradeHref="/app/settings/plan"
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
