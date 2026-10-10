import type { SourceKind } from "@/lib/report-metrics";

/* What a cited page means for you, in one pill: your own site, a rival's
   site, a site already on your side, or a gap to close. */
export type SourceStatus = "owned" | "competitor" | "mentions" | "gap";

export function sourceStatus(kind: SourceKind | undefined, mentionsYou: boolean): SourceStatus {
  if (kind === "owned") return "owned";
  if (kind === "competitor") return "competitor";
  return mentionsYou ? "mentions" : "gap";
}

const STYLE: Record<SourceStatus, { label: string; cls: string }> = {
  owned: { label: "Your site", cls: "bg-spot/15 text-spot" },
  competitor: { label: "Competitor", cls: "bg-white/[0.08] text-ink-secondary" },
  mentions: { label: "Mentions you", cls: "bg-[#4fd1a5]/[0.1] text-[#4fd1a5]" },
  gap: { label: "Gap", cls: "border border-white/[0.12] text-ink-secondary" },
};

export default function SourceTag({ status, className = "" }: { status: SourceStatus; className?: string }) {
  const s = STYLE[status];
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-[600] ${s.cls} ${className}`}>{s.label}</span>;
}
