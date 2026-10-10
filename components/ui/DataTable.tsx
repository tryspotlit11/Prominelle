import type { ReactNode } from "react";

/* Shared shell for the product's ledgers. Both Peec and Trakkr lead with a
   dense, real data table rather than cards, and it's the right form here:
   the source list IS tabular, and a table communicates "measured" in a way
   a stack of rounded cards never does.

   Wide content scrolls inside its own container so the page body never
   scrolls horizontally on a phone. */
export function Table({
  children,
  className = "",
  compact = false,
}: {
  children: ReactNode;
  className?: string;
  /* Tables narrow enough to fit a phone opt out of the min-width so they
     never hand the user a sideways scroll they didn't ask for. */
  compact?: boolean;
}) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table
        className={`w-full border-collapse text-left ${
          compact ? "" : "min-w-[34rem]"
        }`}
      >
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  align = "left",
  className = "",
}: {
  children?: ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <th
      scope="col"
      className={`border-b border-white/[0.07] pb-2.5 text-body-13 font-[500] text-ink-muted ${
        align === "right" ? "text-right" : "text-left"
      } ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  align = "left",
  className = "",
  colSpan,
}: {
  children?: ReactNode;
  align?: "left" | "right";
  className?: string;
  colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      className={`border-b border-white/[0.06] py-3 align-middle ${
        align === "right" ? "text-right" : "text-left"
      } ${className}`}
    >
      {children}
    </td>
  );
}

/* The weight column. A bar plus a number scans faster than either alone —
   shape for ranking, digit for the exact value. */
export function WeightCell({
  value,
  max,
  bar,
}: {
  value: number;
  max: number;
  bar?: ReactNode;
}) {
  return (
    <span className="inline-flex items-center justify-end gap-2.5">
      <span className="hidden h-[3px] w-16 overflow-hidden rounded-full bg-white/[0.07] sm:block">
        {bar ?? (
          <span
            className="block h-full rounded-full bg-ink-faint"
            style={{ transform: `scaleX(${value / max})`, transformOrigin: "left" }}
          />
        )}
      </span>
      <span className="numeric w-6 text-right text-body-13 text-ink-muted">
        {value}
      </span>
    </span>
  );
}
