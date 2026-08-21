import type { ReactNode } from "react";
import InfoHint from "@/components/ui/InfoHint";

/* Every panel in the app shell is the same object: a hairline outline, a
   header band separated by a rule, then content. Defining it once is what
   stops the dashboard from drifting into six slightly-different cards.

   ── panels are OUTLINED, never FILLED ──────────────────────────────────
   This used to carry bg-surface. That is one step lighter than the page
   ground (L* 18.4 vs 15.0), and with a panel around every block on the
   screen the result was a dashboard made mostly of grey rectangles — the
   ground was barely visible, so the whole thing read as flat and cheap.

   Profound's dashboard is the reference here and it fills nothing: cards,
   tables and stat tiles all sit directly on the same near-black and are
   separated by hairlines alone. That is what makes the dark read as the
   dominant surface rather than as a gap between panels.

   So structure comes from BORDERS, and fill is reserved for the two cases
   that genuinely need to lift off the page: hover feedback, and overlays
   (Card `raised`). If a new panel seems to need a fill to be legible, the
   fix is almost always hierarchy in the type, not a lighter box. */
export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex flex-col border border-hairline ${className}`}>
      {children}
    </section>
  );
}

export function PanelHeader({
  label,
  title,
  hint,
  aside,
}: {
  label: string;
  title: string;
  hint?: string;
  aside?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-hairline px-5 py-4">
      <div className="min-w-0">
        <p className="label-mono flex items-center gap-1.5 text-ink-faint">
          {label}
          {hint && <InfoHint text={hint} />}
        </p>
        <h2 className="mt-1.5 text-title-20 text-ink">{title}</h2>
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </header>
  );
}

/* Panels whose body is a table want the table flush to the hairline; panels
   with prose or tiles want padding. Separating the two keeps the callsites
   from re-deciding it each time. */
export function PanelBody({
  children,
  flush = false,
}: {
  children: ReactNode;
  flush?: boolean;
}) {
  return <div className={flush ? "" : "px-5 py-4"}>{children}</div>;
}

/* Shown instead of a chart or table when there is genuinely nothing to draw.
   A chart axis with one point on it looks broken; saying so looks deliberate. */
export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center justify-center border border-dashed border-hairline-strong px-5 py-10 text-center">
      <p className="max-w-[42ch] text-body-13 text-ink-muted">{children}</p>
    </div>
  );
}
