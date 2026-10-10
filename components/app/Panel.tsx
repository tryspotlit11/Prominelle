import type { ReactNode } from "react";
import InfoHint from "@/components/ui/InfoHint";

/* Every panel in the app is the same object: one calm, flat surface with a
   hairline, a header band, then content. Defining it once is what stops the
   app drifting into six slightly different cards.

   The surface is deliberately quiet — a 2% lift and a 7% hairline, no glow,
   no shadow — so the numbers and words carry the hierarchy, not the boxes.
   It matches Card variant="plate" in components/ui. */
export function Panel({
  children,
  className = "",
  id,
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  /** id of the panel's heading, so the section is announced by name. */
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`flex min-w-0 flex-col rounded-[16px] border border-white/[0.07] bg-white/[0.02] ${className}`}
    >
      {children}
    </section>
  );
}

/* Callers pass a short `label` (it used to render as a small caps eyebrow
   above the title). The title alone now names the panel, so the label is
   hidden unless `showLabel` asks for it — then it renders in sentence case.
   The hint sits beside the heading, not inside it, so a screen reader's
   heading list reads just the title. */
export function PanelHeader({
  label,
  title,
  hint,
  aside,
  description,
  showLabel = false,
  headingId,
  headingLevel = 2,
}: {
  label?: string;
  title: string;
  hint?: string;
  aside?: ReactNode;
  /** One plain sentence under the title. */
  description?: ReactNode;
  showLabel?: boolean;
  headingId?: string;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 3 ? "h3" : "h2";

  return (
    <header className="flex items-start justify-between gap-4 border-b border-white/[0.06] px-5 py-4">
      <div className="min-w-0 flex-1">
        {showLabel && label && (
          <p className="mb-1 text-body-13 text-ink-muted">{sentenceCase(label)}</p>
        )}
        <div className="flex items-center gap-2">
          <Heading id={headingId} className="text-body-15 font-[550] text-ink">
            {title}
          </Heading>
          {hint && <InfoHint text={hint} />}
        </div>
        {description && (
          <p className="mt-1 max-w-[60ch] text-body-13 text-ink-muted">{description}</p>
        )}
      </div>
      {aside && <div className="flex shrink-0 items-center">{aside}</div>}
    </header>
  );
}

/* Panels whose body is a table want the table flush to the hairline; panels
   with prose or tiles want padding. Separating the two keeps the callsites
   from re-deciding it each time. */
export function PanelBody({
  children,
  flush = false,
  className = "",
}: {
  children: ReactNode;
  flush?: boolean;
  className?: string;
}) {
  return <div className={`${flush ? "" : "px-5 py-4"} ${className}`}>{children}</div>;
}

/* Shown instead of a chart or table when there is genuinely nothing to draw.
   A chart axis with one point on it looks broken; saying so looks deliberate. */
export function EmptyNote({
  children,
  action,
}: {
  children: ReactNode;
  /** Optional next step (a link or button) under the note. */
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/[0.1] px-5 py-8 text-center">
      <p className="max-w-[46ch] text-body-13 text-ink-muted">{children}</p>
      {action}
    </div>
  );
}

function sentenceCase(text: string) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}
