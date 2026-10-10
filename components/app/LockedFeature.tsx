import EarlyAccessButton from "@/components/ui/EarlyAccessButton";

/* The free plan's lock, Trakkr-style: the person stays in the product and
   sees what's behind it. Payments don't exist yet, so the action records
   interest ("Early access") instead of an upgrade — which also tells the
   founder which Pro feature people want most (feature_interest table). */
export default function LockedFeature({
  feature,
  title,
  body,
}: {
  /** FeatureKey or free-form key recorded by /api/interest. */
  feature: string;
  title: string;
  body: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-dashed border-white/[0.12] bg-white/[0.015] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white/[0.05] text-ink-muted"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
        <div>
          <p className="text-body-15 font-[500] text-ink">
            {title} <span className="ml-1 rounded-full bg-accent/12 px-2 py-0.5 text-[12px] font-[550] text-accent">Pro</span>
          </p>
          <p className="mt-0.5 text-body-13 text-ink-muted">{body}</p>
        </div>
      </div>
      <EarlyAccessButton feature={feature} label={title} className="shrink-0 sm:ml-4" />
    </div>
  );
}
