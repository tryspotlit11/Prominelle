import type { ReactNode } from "react";

/* One header for every page inside /app: the page's name (matching its
   sidebar label), one plain sentence saying what question the page answers,
   and optional actions on the right. Deliberately static — the app has no
   entrance motion. */
export default function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  /** One sentence: what this page tells the user. */
  description?: ReactNode;
  actions?: ReactNode;
  /** Optional context above the title, e.g. the active brand's domain. */
  eyebrow?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-white/[0.06] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1.5 text-body-13 text-ink-muted">{eyebrow}</p>}
        <h1 className="text-title-32 text-ink">{title}</h1>
        {description && (
          <p className="mt-2 max-w-[64ch] text-body-15 text-ink-secondary">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
