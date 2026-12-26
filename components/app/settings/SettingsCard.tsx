import type { ReactNode } from "react";

/* Settings surfaces (RadarKit's pattern): one card per topic, a stack of
   rows inside it, each row = what it is (title + one line) on the left and
   the control on the right. Danger is the only coloured title. */

export function SettingsCard({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-20 flex-col gap-3">
      <div>
        <h2 id={`${id}-title`} className="text-body-15 font-[550] text-ink">
          {title}
        </h2>
        {description && <p className="mt-0.5 text-body-13 text-ink-muted">{description}</p>}
      </div>
      <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[16px] border border-white/[0.07] bg-white/[0.02]">
        {children}
      </div>
    </section>
  );
}

export function SettingsRow({
  title,
  description,
  control,
  danger = false,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** Right-hand control (toggle, button, link). */
  control?: ReactNode;
  danger?: boolean;
  /** Extra content under the row (a form). */
  children?: ReactNode;
}) {
  return (
    <div className="px-5 py-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1">
          <p className={`text-body-13 font-[550] ${danger ? "text-danger" : "text-ink"}`}>{title}</p>
          {description && <p className="mt-0.5 text-body-13 text-ink-muted">{description}</p>}
        </div>
        {control && <div className="flex shrink-0 items-center gap-2">{control}</div>}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
