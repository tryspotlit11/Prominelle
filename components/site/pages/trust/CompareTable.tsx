import type { ReactNode } from "react";
import Favicon from "@/components/home/Favicon";
import { Mark } from "./ui";
import { CHOOSE, LAST_CHECKED, PRODUCTS, ROWS, type Cell, type Product } from "./compare-data";

/* The comparison, two ways:
   · lg and up: one semantic table, header row sticky under the site bar
     (no overflow wrapper, so sticky works against the page scroll).
   · below lg: one stacked card per product, same rows, same order.
   Prominelle's column is tinted, never ranked. */

export function ProductMark({ p, size = 20 }: { p: Product; size?: number }) {
  if (p.us) {
    return (
      <span
        aria-hidden
        style={{ width: size, height: size }}
        className="inline-flex shrink-0 items-center justify-center rounded-[6px] bg-accent/15 text-accent"
      >
        <svg width={Math.round(size * 0.6)} height={Math.round(size * 0.6)} viewBox="0 0 64 64">
          <path fill="currentColor" d="M8 8h31v8l-6 6H21v18l-6 7H8V8Z" />
          <path fill="currentColor" d="M44 21h12v35H26v-7l7-7h10V28l7-7h-6Z" />
        </svg>
      </span>
    );
  }
  return <Favicon domain={p.domain} size={size} className="rounded-[6px]" />;
}

function CellBody({ cell, small = false }: { cell?: Cell; small?: boolean }) {
  if (!cell) return <span className="text-ink-faint">—</span>;
  return (
    <span className="flex items-start gap-2">
      {cell.mark && <Mark kind={cell.mark} className="mt-px" />}
      <span className={small ? "text-[12.5px] leading-[1.5]" : ""}>{cell.text}</span>
    </span>
  );
}

const chooseRow = { id: "choose", label: "Choose it if…" };

export default function CompareTable() {
  return (
    <>
      {/* ── desktop table ── */}
      <div className="hidden lg:block">
        <table className="w-full table-fixed border-separate border-spacing-0 text-left text-[13px] leading-[1.5]">
          <caption className="sr-only">
            Prominelle compared with Profound, Peec AI, Otterly.AI, Trakkr and RadarKit. Competitor facts from their public pages,
            last checked {LAST_CHECKED}.
          </caption>
          <colgroup>
            <col className="w-[10.5rem]" />
            {PRODUCTS.map((p) => (
              <col key={p.id} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="sticky top-[76px] z-20 border-b border-white/[0.08] bg-bg px-3 pb-3 pt-4 align-bottom">
                <span className="font-mono text-[10.5px] font-normal uppercase tracking-[0.08em] text-ink-faint">Checked {LAST_CHECKED}</span>
              </th>
              {PRODUCTS.map((p) => (
                <th
                  key={p.id}
                  scope="col"
                  className={`sticky top-[76px] z-20 border-b px-3 pb-3 pt-4 align-bottom font-normal ${
                    p.us ? "rounded-t-xl border-spot/40 bg-[#131313]" : "border-white/[0.08] bg-bg"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <ProductMark p={p} />
                    <span className={`truncate text-body-15 font-[550] ${p.us ? "text-spot" : "text-ink"}`}>{p.name}</span>
                  </span>
                  {p.pricingUrl ? (
                    <a
                      href={p.pricingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 rounded text-[11.5px] text-ink-muted underline decoration-white/15 underline-offset-[3px] hover:text-ink hover:decoration-white/50"
                    >
                      Pricing page
                      <ExtIcon />
                      <span className="sr-only"> for {p.name} (opens in a new tab)</span>
                    </a>
                  ) : (
                    <span className="mt-1.5 block text-[11.5px] text-spot/80">That&apos;s us</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.id} className="group">
                <th scope="row" className="border-b border-white/[0.06] px-3 py-4 align-top font-normal">
                  <span className="block text-body-13 font-[550] text-ink">{r.label}</span>
                  {r.hint && <span className="mt-0.5 block text-[11.5px] text-ink-faint">{r.hint}</span>}
                </th>
                {PRODUCTS.map((p) => (
                  <td
                    key={p.id}
                    className={`border-b px-3 py-4 align-top transition-colors group-hover:bg-white/[0.015] ${
                      p.us ? "border-spot/10 bg-spot/[0.045] text-ink" : "border-white/[0.06] text-ink-secondary"
                    } ${r.id === "data" && !p.us ? "text-ink" : ""}`}
                  >
                    <CellBody cell={r.cells[p.id]} />
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className="px-3 py-4 align-top font-normal">
                <span className="block text-body-13 font-[550] text-ink">{chooseRow.label}</span>
                <span className="mt-0.5 block text-[11.5px] text-ink-faint">Where each one fits best</span>
              </th>
              {PRODUCTS.map((p) => (
                <td
                  key={p.id}
                  className={`px-3 py-4 align-top ${p.us ? "rounded-b-xl bg-spot/[0.045] text-ink" : "text-ink-secondary"}`}
                >
                  <span className="text-[12.5px] leading-[1.55]">{CHOOSE[p.id]}</span>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* ── stacked cards, phones and tablets ── */}
      <ul className="grid gap-4 md:grid-cols-2 lg:hidden" aria-label={`Comparison, last checked ${LAST_CHECKED}`}>
        {PRODUCTS.map((p) => (
          <li
            key={p.id}
            className={`overflow-hidden rounded-2xl border ${p.us ? "border-spot/35 bg-spot/[0.04]" : "border-white/[0.08] bg-white/[0.02]"}`}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3.5">
              <h3 className="flex min-w-0 items-center gap-2.5">
                <ProductMark p={p} size={22} />
                <span className={`truncate text-title-20 ${p.us ? "text-spot" : "text-ink"}`}>{p.name}</span>
              </h3>
              {p.pricingUrl ? (
                <a
                  href={p.pricingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 text-[12px] text-ink-muted underline decoration-white/15 underline-offset-[3px] hover:text-ink"
                >
                  Pricing <ExtIcon />
                  <span className="sr-only"> page for {p.name} (opens in a new tab)</span>
                </a>
              ) : (
                <span className="shrink-0 text-[12px] text-spot/80">That&apos;s us</span>
              )}
            </div>
            <dl className="divide-y divide-white/[0.06]">
              {ROWS.map((r) => (
                <CardRow key={r.id} label={r.label}>
                  <CellBody cell={r.cells[p.id]} />
                </CardRow>
              ))}
              <CardRow label={chooseRow.label}>{CHOOSE[p.id]}</CardRow>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

function CardRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.25rem_minmax(0,1fr)] gap-3 px-4 py-3 text-body-13">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="min-w-0 text-ink-secondary">{children}</dd>
    </div>
  );
}

export function ExtIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}
