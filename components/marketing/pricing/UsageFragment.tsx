import type { CSSProperties } from "react";
import InView from "@/components/site/InView";
import { Window } from "@/components/site/fragments";
import { DEMO_SCAN } from "@/lib/demo-data";

/* What fair use looks like inside the app: one meter, and the scans that
   filled it. Sample numbers for the fictional brand; the cap itself (20 a
   month, weekly re-checks included) is the real rule in lib/plans.ts. */

const i = (n: number) => ({ "--i": n }) as CSSProperties;
const CAP = 20;
const USED = 7;

const LOG = [
  { what: `Weekly re-check · ${DEMO_SCAN.domain}`, when: "Mon", auto: true },
  { what: "New scan · client-brand.com", when: "Thu", auto: false },
  { what: `Weekly re-check · ${DEMO_SCAN.domain}`, when: "Mon", auto: true },
];

export default function UsageFragment({ className = "" }: { className?: string }) {
  return (
    <InView className={className}>
      <Window title="Usage">
        <div className="fx-rise flex items-end justify-between gap-3" style={i(0)}>
          <p className="text-body-13 text-ink-secondary">Scans used this month</p>
          <p className="numeric text-ink">
            <span className="text-[22px] font-[550] leading-none">{USED}</span>
            <span className="text-body-13 text-ink-muted"> / {CAP}</span>
          </p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
          <span className="fx-grow-x block h-full rounded-full bg-accent" style={{ width: `${(USED / CAP) * 100}%`, ...i(2) }} />
        </div>
        <ul className="mt-4 divide-y divide-white/[0.06]">
          {LOG.map((l, k) => (
            <li key={k} className="fx-rise flex items-center justify-between gap-3 py-2.5 text-[12px]" style={i(k + 3)}>
              <span className="flex min-w-0 items-center gap-2">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${l.auto ? "bg-accent" : "bg-white/40"}`} aria-hidden />
                <span className="truncate text-ink-secondary">{l.what}</span>
              </span>
              <span className="shrink-0 text-ink-muted">{l.when}</span>
            </li>
          ))}
        </ul>
      </Window>
    </InView>
  );
}
