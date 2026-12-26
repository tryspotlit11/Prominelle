import { AiLogoStack } from "@/components/app/AiLogo";
import { COMPARE, PLAN_COPY, type Cell } from "@/lib/plan-copy";

/* Compare plans: every row a thing a buyer weighs, the same words as the
   cards (lib/plan-copy.ts). Plan names and prices stay in view while the
   rows scroll (Trakkr). No sideways scroll on a phone: the label column
   takes what is left and the two value columns stay narrow. */

/* sits just under the floating navbar */
const HEAD = "sticky top-[5.25rem] z-10 border-b border-white/[0.08] bg-[#0c0c0d] py-4 align-top";

export default function CompareTable({ growthAvailable = true }: { growthAvailable?: boolean }) {
  return (
    <table className="w-full table-fixed border-separate border-spacing-0 rounded-[20px] border border-white/[0.08] text-left text-body-15">
      <caption className="sr-only">Compare Pro and Growth</caption>
      <colgroup>
        <col />
        <col className="w-[5.5rem] sm:w-[12rem]" />
        <col className="w-[5.5rem] sm:w-[12rem]" />
      </colgroup>
      <thead>
        <tr>
          <th scope="col" className={`${HEAD} rounded-tl-[19px] pl-4 sm:pl-7`}>
            <span className="hidden text-body-13 font-[400] text-ink-muted sm:inline">Prices in USD, a month</span>
            <span className="sr-only sm:hidden">Feature</span>
          </th>
          {PLAN_COPY.map((p, i) => (
            <th key={p.id} scope="col" className={`${HEAD} px-3 sm:px-5 ${i ? "rounded-tr-[19px]" : ""}`}>
              <span className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                <span className="font-[550] text-ink">{p.name}</span>
                <span className="numeric text-body-13 font-[400] text-ink-secondary">${p.monthly}</span>
              </span>
              <a
                href={p.id === "growth" && !growthAvailable ? "/contact" : `/api/billing/checkout?plan=${p.id}&interval=month`}
                className={`mt-3 hidden min-h-9 w-full items-center justify-center rounded-[10px] text-body-13 font-[550] sm:inline-flex ${i ? "btn-primary" : "btn-ghost"}`}
              >
                {p.id === "growth" && !growthAvailable ? "Contact us" : p.cta}
              </a>
            </th>
          ))}
        </tr>
      </thead>
      {COMPARE.map((g, gi) => (
        <tbody key={g.group}>
          <tr>
            <th scope="colgroup" colSpan={3} className={`bg-white/[0.025] px-4 py-3 text-body-13 font-[550] text-ink sm:px-7 ${gi ? "border-t border-white/[0.08]" : ""}`}>
              {g.group}
            </th>
          </tr>
          {g.rows.map((r) => (
            <tr key={r.label}>
              <th scope="row" className="border-t border-white/[0.06] py-3.5 pl-4 pr-2 align-top font-[400] text-ink sm:pl-7">
                <span className="flex flex-wrap items-center gap-2">
                  {r.label}
                  {r.logos && <AiLogoStack size={16} />}
                </span>
                {r.hint && <span className="mt-0.5 hidden text-body-13 text-ink-muted sm:block">{r.hint}</span>}
              </th>
              {[r.pro, r.growth].map((v, i) => (
                <td key={i} className="border-l border-t border-white/[0.06] px-3 py-3.5 align-top sm:px-5">
                  <Value v={v} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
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
