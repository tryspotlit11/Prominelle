import BrandLogo from "./BrandLogo";
import Favicon from "@/components/home/Favicon";
import type { Brand } from "@/lib/report-metrics";

/* Overlapping logo rows: the brands an answer named (in answer order —
   RadarKit's "Ranking" strip) and the sites it read. */

export function BrandStack({
  names,
  brands,
  you,
  max = 5,
  size = 20,
  label = true,
}: {
  names: string[];
  brands: Map<string, Brand>;
  you?: string;
  max?: number;
  size?: number;
  /** Show the first name and "+N" after the logos. */
  label?: boolean;
}) {
  if (names.length === 0) return <span className="text-[12px] text-ink-faint">None</span>;
  const shown = names.slice(0, max);
  return (
    <span className="flex min-w-0 items-center gap-1.5" title={names.join(", ")}>
      <span className="flex shrink-0 -space-x-1">
        {shown.map((n) => {
          const isYou = n === you;
          return (
            <span key={n} className={`rounded-[7px] bg-[#121212] ${isYou ? "ring-2 ring-spot" : "ring-2 ring-[#121212]"}`}>
              <BrandLogo name={n} domain={brands.get(n)?.domain ?? null} size={size} you={isYou} />
            </span>
          );
        })}
      </span>
      {names.length > max && <span className="numeric shrink-0 text-[11px] text-ink-muted">+{names.length - max}</span>}
      {label && <span className="truncate text-[12px] text-ink-muted">{shown[0] === you ? "You" : shown[0]}</span>}
      <span className="sr-only">: {names.join(", ")}</span>
    </span>
  );
}

export function SiteStack({ domains, max = 4, size = 18 }: { domains: string[]; max?: number; size?: number }) {
  if (domains.length === 0) return <span className="text-[12px] text-ink-faint">None</span>;
  const shown = domains.slice(0, max);
  return (
    <span className="flex items-center gap-1.5" title={domains.join(", ")}>
      <span className="flex -space-x-1">
        {shown.map((d) => (
          <span key={d} className="rounded-full ring-2 ring-[#121212]">
            <Favicon domain={d} size={size} />
          </span>
        ))}
      </span>
      {domains.length > max && <span className="numeric text-[11px] text-ink-muted">+{domains.length - max}</span>}
      <span className="sr-only">: {domains.join(", ")}</span>
    </span>
  );
}

/* Brands in an answer, in the order the answer placed them. */
export function answerOrder(places: Record<string, number>): string[] {
  return Object.entries(places)
    .sort(([, a], [, b]) => (a || 99) - (b || 99))
    .map(([n]) => n);
}
