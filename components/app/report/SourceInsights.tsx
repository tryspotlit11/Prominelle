import Favicon from "@/components/home/Favicon";
import { KIND_COLOR, KIND_HOW, KIND_NAME, KIND_ORDER } from "./palette";
import { pct } from "./format";
import type { DomainStat } from "@/lib/report-metrics";

/* RadarKit's two Citation Data headers, in our words.
   · Content types: what kinds of site AI reads, with the leading sites of
     each kind and how to get onto that kind.
   · Your citation rank: where your own site sits among every site AI
     cites, with the top five above it. */

export function ContentTypes({ domains, total }: { domains: DomainStat[]; total: number }) {
  const rows = KIND_ORDER.map((kind) => {
    const list = domains.filter((d) => d.kind === kind);
    return {
      kind,
      cited: list.reduce((s, d) => s + d.cited, 0),
      leaders: list.slice(0, 5).map((d) => d.domain),
      onSide: list.filter((d) => d.mentionsYou).length,
      sites: list.length,
    };
  })
    .filter((r) => r.cited > 0)
    .sort((a, b) => b.cited - a.cited);
  const sum = total || 1;
  const top = rows.slice(0, 3).reduce((s, r) => s + r.cited, 0);

  return (
    <div className="px-5 pb-5 sm:px-6">
      <p className="text-body-13 text-ink-secondary">
        <span className="numeric font-[550] text-ink">{pct((top / sum) * 100)}</span> of citations come from {Math.min(3, rows.length)} kinds of site.
      </p>
      <div aria-hidden className="mt-3 flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-white/[0.04]">
        {rows.map((r, i) => (
          <span
            key={r.kind}
            className="rr-grow-x h-full"
            style={{ width: `${(r.cited / sum) * 100}%`, background: KIND_COLOR[r.kind], ["--d" as string]: `${120 + i * 70}ms` }}
          />
        ))}
      </div>
      {/* A list, not a wide table, so it fits a half-width card. */}
      <ul className="mt-4 flex flex-col" aria-label="Citations by kind of site">
        {rows.map((r) => (
          <li key={r.kind} className="flex flex-wrap items-start gap-x-4 gap-y-1.5 border-t border-white/[0.06] py-2.5">
            <span className="min-w-[12rem] flex-1">
              <span className="flex items-center gap-2 text-body-13 font-[500] text-ink">
                <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: KIND_COLOR[r.kind] }} />
                {KIND_NAME[r.kind]}
                <span className="numeric ml-auto text-ink">{pct((r.cited / sum) * 100)}</span>
              </span>
              <span className="mt-0.5 block pl-[18px] text-[11px] leading-4 text-ink-muted">{KIND_HOW[r.kind]}</span>
            </span>
            <span className="flex shrink-0 items-center gap-3 pl-[18px] sm:pl-0">
              <span className="flex -space-x-1" title={`Most cited: ${r.leaders.join(", ")}`}>
                {r.leaders.map((d) => (
                  <span key={d} className="rounded-full ring-2 ring-[#121212]">
                    <Favicon domain={d} size={18} />
                  </span>
                ))}
              </span>
              <span className="sr-only">Most cited: {r.leaders.join(", ")}.</span>
              {r.kind !== "owned" && r.kind !== "competitor" && (
                <span className="numeric whitespace-nowrap text-[11px] text-ink-muted">
                  {r.onSide} of {r.sites} on your side
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function citationRank(domains: DomainStat[]) {
  const i = domains.findIndex((d) => d.kind === "owned");
  return { place: i === -1 ? null : i + 1, of: domains.length, own: i === -1 ? null : domains[i] };
}

export function CitationRank({ domains, yourDomain }: { domains: DomainStat[]; yourDomain: string | null }) {
  const { place, of, own } = citationRank(domains);
  const top = domains.slice(0, 5);
  const pinned = own && place && place > 5 ? own : null;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-end justify-between gap-3 px-5 sm:px-6">
        <p className="flex items-baseline gap-1.5">
          <span className="rr-pop text-[30px] leading-none font-[600] tracking-[-0.03em] text-ink [--d:120ms]">{place ? `#${place}` : "—"}</span>
          <span className="text-body-13 text-ink-muted">of {of} sites</span>
        </p>
        <p className="pb-1 text-right text-[12px] text-ink-muted">{place ? "Your site among cited sites" : `${yourDomain ?? "Your site"} isn't cited yet`}</p>
      </div>
      <ol className="mt-3 flex flex-col">
        {top.map((d, i) => (
          <Row key={d.domain} d={d} place={i + 1} />
        ))}
        {pinned && (
          <>
            <li aria-hidden className="px-5 text-center text-[12px] leading-4 text-ink-faint sm:px-6">
              ⋯
            </li>
            <Row d={pinned} place={place!} />
          </>
        )}
      </ol>
      {!place && (
        <p className="mt-auto border-t border-white/[0.06] px-5 py-3 text-[12px] text-ink-muted sm:px-6">
          AI didn&apos;t cite any page of your site. A clear page that answers your buyers&apos; questions is the first step.
        </p>
      )}
    </div>
  );
}

function Row({ d, place }: { d: DomainStat; place: number }) {
  const own = d.kind === "owned";
  return (
    <li className={`flex items-center gap-3 border-t border-white/[0.06] px-5 py-2.5 sm:px-6 ${own ? "bg-accent/[0.05]" : ""}`}>
      <span className="numeric w-5 text-[12px] text-ink-muted">{place}</span>
      <Favicon domain={d.domain} size={18} />
      <span className={`min-w-0 flex-1 truncate text-body-13 ${own ? "font-[550] text-accent" : "text-ink"}`}>{d.domain}</span>
      {own && <span className="rounded-full bg-spot/15 px-1.5 py-px text-[10px] font-[600] text-spot">You</span>}
      <span className="numeric w-10 text-right text-[12px] text-ink-muted">×{d.cited}</span>
      <span className="numeric w-11 text-right text-body-13 text-ink-secondary">{pct(d.share)}</span>
    </li>
  );
}
