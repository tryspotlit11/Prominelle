import { COMPARE, PLAN_COPY, type Cell } from "@/lib/plan-copy";

/* Compare plans: plain, every row a thing a buyer weighs, the same words
   as the cards (lib/plan-copy.ts). Rank Prompt and RadarKit show a table
   like this under their cards; ours stays short (15 rows, 3 groups). */
export default function CompareTable() {
  return (
    <div className="overflow-x-auto rounded-[18px] border border-white/[0.07]">
      <table className="w-full min-w-[34rem] border-collapse text-left text-body-15">
        <caption className="sr-only">Compare Pro and Growth</caption>
        <thead>
          <tr className="bg-white/[0.02]">
            <th scope="col" className="w-1/2 px-5 py-4 text-body-13 font-[500] text-ink-muted">
              Plan
            </th>
            {PLAN_COPY.map((p) => (
              <th key={p.id} scope="col" className="px-5 py-4 text-ink">
                <span className="block font-[550]">{p.name}</span>
                <span className="numeric text-body-13 font-[400] text-ink-muted">${p.monthly} / month</span>
              </th>
            ))}
          </tr>
        </thead>
        {COMPARE.map((g) => (
          <tbody key={g.group}>
            <tr>
              <th
                colSpan={3}
                scope="colgroup"
                className="border-t border-white/[0.07] px-5 pb-2 pt-6 text-body-13 font-[550] uppercase tracking-[0.06em] text-ink-secondary"
              >
                {g.group}
              </th>
            </tr>
            {g.rows.map((r) => (
              <tr key={r.label} className="border-t border-white/[0.05]">
                <th scope="row" className="px-5 py-3.5 font-[400] text-ink">
                  {r.label}
                  {r.hint && <span className="mt-0.5 block text-body-13 text-ink-muted">{r.hint}</span>}
                </th>
                <td className="px-5 py-3.5">
                  <Value v={r.pro} />
                </td>
                <td className="px-5 py-3.5">
                  <Value v={r.growth} />
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

function Value({ v }: { v: Cell }) {
  if (v === true)
    return (
      <span className="inline-flex items-center text-accent">
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 12.5l4.2 4.2L19 7" />
        </svg>
        <span className="sr-only">Included</span>
      </span>
    );
  if (v === false)
    return (
      <span className="text-ink-faint">
        —<span className="sr-only">Not included</span>
      </span>
    );
  return <span className="numeric text-ink">{v}</span>;
}
