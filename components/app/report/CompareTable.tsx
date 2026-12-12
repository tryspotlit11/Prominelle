import Link from "next/link";
import BrandLogo from "./BrandLogo";
import Delta from "./Delta";
import { pct, promptHref } from "./format";
import type { BrandDelta, BrandStat, DomainStat, KindCoverage, PromptStat } from "@/lib/report-metrics";

/* Competitor comparison: you pinned on top (always "me vs them", even when
   you score lowest), then every brand with the numbers that explain its
   place, the change since the last scan, its own site's share of
   citations, the kind of question it owns and the prompt it wins most. */

export interface CompareRow {
  b: BrandStat;
  delta: BrandDelta | undefined;
  citeShare: number | null;
  strongest: { kind: string; value: number } | null;
  best: { key: string; question: string; count: number } | null;
  /** Mean sentiment score 0–100 in the same answers; null = not scored. */
  sentiment: number | null;
}

export function compareRows(
  brands: BrandStat[],
  deltas: Record<string, BrandDelta>,
  domains: DomainStat[],
  byKind: KindCoverage[],
  prompts: PromptStat[],
  sentiment: Record<string, number> = {},
): CompareRow[] {
  const shareOf = new Map(domains.map((d) => [d.domain, d.share]));
  const own = domains.find((d) => d.kind === "owned");
  const ordered = [...brands].sort((a, b) => Number(b.isYou) - Number(a.isYou) || b.coverage - a.coverage || b.mentions - a.mentions);
  return ordered.map((b) => {
    /* Questions about your own brand ("What is Notion…") aren't a rival's
       ground: Confluence named as an alternative there isn't its strength. */
    const strongest = byKind
      .filter((k) => b.isYou || k.kind !== "Your brand")
      .map((k) => ({ kind: k.kind as string, value: k.values[b.name] ?? 0 }))
      .sort((x, y) => y.value - x.value)[0];
    let best: CompareRow["best"] = null;
    for (const p of prompts) {
      if (!b.isYou && p.kind === "Your brand") continue;
      const count = b.isYou ? p.named : (p.competitors.find((c) => c.name === b.name)?.count ?? 0);
      if (count > 0 && (!best || count > best.count)) best = { key: p.key, question: p.question, count };
    }
    return {
      b,
      delta: deltas[b.name],
      citeShare: b.isYou ? (own?.share ?? null) : b.domain ? (shareOf.get(b.domain) ?? null) : null,
      strongest: strongest && strongest.value > 0 ? strongest : null,
      best,
      sentiment: sentiment[b.name] ?? null,
    };
  });
}

export default function CompareTable({ rows, answers }: { rows: CompareRow[]; answers: number }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[64rem] border-collapse text-left">
        <caption className="sr-only">Every brand compared with you, you first</caption>
        <thead>
          <tr className="border-y border-white/[0.07] bg-white/[0.015] text-[12px] text-ink-muted">
            <th scope="col" className="py-2.5 pl-5 pr-3 font-[500] sm:pl-6">Brand</th>
            <th scope="col" className="py-2.5 pr-3 font-[500]">Visibility</th>
            <th scope="col" className="py-2.5 pr-3 text-right font-[500]">Share of voice</th>
            <th scope="col" className="py-2.5 pr-3 text-right font-[500]">Avg. position</th>
            <th scope="col" className="py-2.5 pr-3 text-right font-[500]">Sentiment</th>
            <th scope="col" className="py-2.5 pr-3 text-right font-[500]">Citation share</th>
            <th scope="col" className="py-2.5 pr-3 font-[500]">Strongest topic</th>
            <th scope="col" className="py-2.5 pr-5 font-[500] sm:pr-6">Wins most on</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ b, delta, citeShare, strongest, best, sentiment }, i) => (
            <tr
              key={b.name}
              className={`rr-card-in border-b border-white/[0.06] transition-colors duration-150 last:border-b-0 ${
                b.isYou ? "bg-spot/[0.06] hover:bg-spot/[0.08]" : "hover:bg-white/[0.025]"
              }`}
              style={{ ["--i" as string]: Math.min(i, 8) }}
            >
              <th scope="row" className="py-3 pl-5 pr-3 font-normal sm:pl-6">
                <span className="flex min-w-0 items-center gap-2.5">
                  <BrandLogo name={b.name} domain={b.domain} size={22} you={b.isYou} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5">
                      <span className={`truncate text-body-13 font-[500] ${b.isYou ? "text-spot" : "text-ink"}`}>{b.name}</span>
                      {b.isYou && <span className="rounded-full bg-spot/15 px-1.5 py-px text-[10px] font-[600] text-spot">You</span>}
                      {b.tracked === false && <span title="Not in your competitor list: we found it ranked in the answers." className="whitespace-nowrap rounded-full border border-white/[0.1] px-1.5 py-px text-[10px] text-ink-muted">Found in answers</span>}
                    </span>
                    <span className="block truncate text-[11px] text-ink-muted">{b.domain ?? "site unknown"}</span>
                  </span>
                </span>
              </th>
              <td className="py-3 pr-3">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="block h-1.5 w-14 overflow-hidden rounded-full bg-white/[0.07]">
                    <span className={`rr-grow-x block h-full rounded-full ${b.isYou ? "bg-spot" : "bg-white/30"}`} style={{ width: `${b.coverage}%` }} />
                  </span>
                  <span className="numeric w-10 text-body-13 text-ink">{pct(b.coverage)}</span>
                  <Delta value={delta?.coverage} />
                </span>
                <span className="sr-only">
                  named in {b.mentions} of {answers} answers
                </span>
              </td>
              <td className="py-3 pr-3 text-right">
                <span className="inline-flex items-center gap-1.5">
                  <Delta value={delta?.share} />
                  <span className="numeric text-body-13 text-ink-secondary">{pct(b.share)}</span>
                </span>
              </td>
              <td className="py-3 pr-3 text-right">
                <span className="inline-flex items-center gap-1.5">
                  <Delta value={delta?.avgPosition} lowerIsBetter />
                  <span className="numeric text-body-13 text-ink-secondary">{b.avgPosition === null ? "—" : `#${b.avgPosition.toFixed(1)}`}</span>
                </span>
              </td>
              <td className="numeric py-3 pr-3 text-right text-body-13">
                {sentiment === null ? (
                  <span className="text-ink-faint">—</span>
                ) : (
                  <span className={sentiment >= 65 ? "text-[#4fd1a5]" : sentiment >= 45 ? "text-ink-secondary" : "text-danger"}>{Math.round(sentiment)}</span>
                )}
              </td>
              <td className="numeric py-3 pr-3 text-right text-body-13 text-ink-secondary">{citeShare === null ? "—" : pct(citeShare)}</td>
              <td className="py-3 pr-3">
                {strongest ? (
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.08] px-2 py-0.5 text-[11px] text-ink-secondary">
                    {strongest.kind}
                    <span className="numeric text-ink-muted">{pct(strongest.value)}</span>
                  </span>
                ) : (
                  <span className="text-[12px] text-ink-faint">—</span>
                )}
              </td>
              <td className="max-w-[18rem] py-3 pr-5 sm:pr-6">
                {best ? (
                  <Link href={promptHref(best.key)} className="block truncate text-[12px] text-ink-secondary hover:text-accent" title={best.question}>
                    {best.question}
                    <span className="numeric text-ink-muted"> · {best.count}×</span>
                  </Link>
                ) : (
                  <span className="text-[12px] text-ink-faint">Not named yet</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
