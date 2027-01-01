import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import BrandLogo from "./BrandLogo";
import FilterBar from "./FilterBar";
import { ago, shortDate } from "./format";
import { BTN_PRIMARY, BTN_SECONDARY, formatDate, plural } from "@/components/app/features/ui";
import { Icon } from "@/components/app/shell/icons";
import type { BrandReport } from "@/lib/brand-report";
import { RANGES } from "@/lib/report-metrics";

/* The top of every Brand report page, in Otterly's order:
   breadcrumb → brand identity + actions → filter row → "based on …". */
export default function BrandHeader({
  report,
  page,
  actions,
  filters = true,
  showKinds = true,
  crumbs = [],
  title,
  readOnly = false,
}: {
  report: BrandReport;
  /** The page name, shown in the breadcrumb (Overview, Prompts…). */
  page: string;
  actions?: ReactNode;
  /** Hide the filter row on pages that don't use it (Scan history). */
  filters?: boolean;
  /** Hide the question-type menu where the page has its own (Prompts' topics). */
  showKinds?: boolean;
  /** Extra breadcrumb steps before the page (a prompt page: Prompts). */
  crumbs?: { label: string; href: string }[];
  /** Override the H1 (a prompt page shows the prompt). */
  title?: ReactNode;
  /** The public share page (app/s/[token]): no breadcrumb, no "Run a new scan". */
  readOnly?: boolean;
}) {
  const { model, category, latestId, freshness } = report;
  const { you } = model;
  const rangeLabel = RANGES.find((r) => r.key === model.filters.range)?.label ?? "";

  return (
    <div className="flex flex-col gap-5">
      {!readOnly && (
      <nav aria-label="Breadcrumb" className="text-body-13 text-ink-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>Reports</li>
          <li aria-hidden className="text-ink-faint">/</li>
          <li>{you.name}</li>
          {crumbs.map((c) => (
            <li key={c.href} className="contents">
              <span aria-hidden className="text-ink-faint">/</span>
              <Link href={c.href} className="rounded-sm transition-colors duration-150 hover:text-ink">
                {c.label}
              </Link>
            </li>
          ))}
          <li aria-hidden className="text-ink-faint">/</li>
          <li aria-current="page" className="max-w-[28ch] truncate text-ink-secondary">
            {page}
          </li>
        </ol>
      </nav>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span className="relative inline-flex rounded-[14px] border border-white/[0.08] bg-white/[0.04] p-2 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.06)]">
            <BrandLogo name={you.name} domain={you.domain} size={36} you />
          </span>
          <div className="min-w-0">
            <h1 className={title ? "text-title-24 text-ink" : "truncate text-title-32 text-ink"}>{title ?? (page === "Overview" ? you.name : page)}</h1>
            <p className="mt-1 truncate text-body-13 text-ink-muted">
              {page === "Overview" ? null : <>{you.name} · </>}
              {you.domain}
              {category && <> · {category}</>}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          {!readOnly && (
            <Link href={you.domain ? `/scan?d=${encodeURIComponent(you.domain)}` : "/scan"} className={BTN_PRIMARY}>
              <Icon name="scan" size={16} />
              Run a new scan
            </Link>
          )}
        </div>
      </div>

      {/* Suspense: FilterBar reads the URL, which a static page (the /demo
          sample) only knows in the browser. Dynamic app pages render it at once. */}
      {filters && (
      <Suspense fallback={null}>
      <FilterBar
        filters={model.filters}
        kinds={showKinds ? model.kindsPresent : []}
        live={model.runs.length > 0 && model.runs.every((r) => r.engine !== "simulated" && r.engine !== "sample")}
        aiView={report.aiView}
        sample={model.runs.some((r) => r.engine === "sample")}
        summary={
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.02] px-2.5 py-1">
              <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${freshness.tracking ? "bg-[#4fd1a5]" : "bg-ink-faint"}`} />
              {freshness.note ?? <>Checked {ago(freshness.lastChecked)}</>}
              {!freshness.note && <span aria-hidden className="text-ink-faint">·</span>}
              {freshness.note ? null : freshness.tracking ? (
                freshness.nextCheck ? (
                  <>next check {shortDate(freshness.nextCheck)}</>
                ) : (
                  <>next check within a day</>
                )
              ) : (
                <Link href="/app/schedule" className="text-accent hover:text-accent-hover">
                  turn on weekly checks
                </Link>
              )}
            </span>
            <span>
              <span className="text-ink-secondary">{plural(model.promptCount, "prompt")}</span>
              {" · "}
              <span className="text-ink-secondary">{plural(model.scans.length, "scan")}</span>
            </span>
          </span>
        }
      />
      </Suspense>
      )}

      {/* No "showing your latest brand" notice: the brand switcher already
          shows which brand this is (lib/focus-brand.ts). */}
      {filters && model.rangeFellBack && (
        <Notice>
          No scans in {rangeLabel.toLowerCase()}. Showing the latest scan, from{" "}
          {formatDate(model.scans[0]?.date)}.
        </Notice>
      )}
    </div>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="rr-fade rounded-[12px] border border-white/[0.07] bg-white/[0.02] px-4 py-2.5 text-body-13 text-ink-secondary">
      {children}
    </p>
  );
}

