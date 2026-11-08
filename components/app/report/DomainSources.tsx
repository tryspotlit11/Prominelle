import Link from "next/link";
import Favicon from "@/components/home/Favicon";
import Donut from "./charts/Donut";
import { ArrowRightIcon } from "@/components/app/features/icons";
import { LINK } from "@/components/app/features/ui";
import { KIND_COLOR, KIND_NAME, KIND_ORDER } from "./palette";
import { pct } from "./format";
import type { DomainStat } from "@/lib/report-metrics";

/* Otterly's "Domain sources": citations by site type in a ring, the top
   domains beside it with their type and share. */
export default function DomainSources({
  domains,
  total,
  limit = 8,
  moreLink = true,
}: {
  domains: DomainStat[];
  total: number;
  limit?: number;
  /** The public share page has no Sources page: hide "All N websites". */
  moreLink?: boolean;
}) {
  const segments = KIND_ORDER.map((k) => ({
    key: k,
    label: KIND_NAME[k],
    color: KIND_COLOR[k],
    value: domains.filter((d) => d.kind === k).reduce((a, d) => a + d.cited, 0),
  }));

  return (
    <div className="grid gap-6 px-5 pb-5 sm:px-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <Donut segments={segments} total={total} totalLabel="citations" />

      <div className="relative min-w-0 overflow-x-auto">
        <table className="w-full min-w-[26rem] text-left">
          <caption className="sr-only">Most cited websites</caption>
          <thead>
            <tr className="text-[12px] text-ink-muted">
              <th scope="col" className="pb-2.5 font-[500]">Website</th>
              <th scope="col" className="pb-2.5 font-[500]">Type</th>
              <th scope="col" className="pb-2.5 text-right font-[500]">Share</th>
              <th scope="col" className="pb-2.5 text-right font-[500]">Mentions you</th>
            </tr>
          </thead>
          <tbody>
            {domains.slice(0, limit).map((d) => (
              <tr key={d.domain} className="border-t border-white/[0.06]">
                <th scope="row" className="py-2.5 pr-3 font-normal">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Favicon domain={d.domain} size={18} />
                    <span className="truncate text-body-13 font-[500] text-ink">{d.domain}</span>
                  </span>
                </th>
                <td className="py-2.5 pr-3">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.08] px-2 py-0.5 text-[11px] font-[500] text-ink-secondary">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: KIND_COLOR[d.kind] }} />
                    {KIND_NAME[d.kind]}
                  </span>
                </td>
                <td className="numeric py-2.5 text-right text-body-13 text-ink">{pct(d.share)}</td>
                <td className="py-2.5 text-right text-[12px]">
                  {d.mentionsYou ? (
                    <span className="font-[550] text-[#4fd1a5]">Yes</span>
                  ) : (
                    <span className="text-ink-muted">No</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {moreLink && (
          <Link href="/app/sources" className={`mt-3 inline-flex min-h-8 items-center gap-1.5 text-body-13 ${LINK}`}>
            All {domains.length} websites
            <ArrowRightIcon size={13} />
          </Link>
        )}
      </div>
    </div>
  );
}
