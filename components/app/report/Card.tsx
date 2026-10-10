import type { ReactNode } from "react";
import Hint from "@/components/app/features/Hint";

/* The one card surface of the brand report. A faint top-lit gradient and an
   inner highlight give depth without noise; hover lifts the border only. */
export const CARD =
  "relative min-w-0 rounded-[18px] border border-white/[0.07] bg-[linear-gradient(180deg,rgb(255_255_255/0.035),rgb(255_255_255/0.012))] shadow-[inset_0_1px_0_0_rgb(255_255_255/0.05)] transition-colors duration-200 hover:border-white/[0.11]";

export default function Card({
  id,
  title,
  hint,
  description,
  actions,
  children,
  className = "",
  bodyClassName = "",
}: {
  id: string;
  title: ReactNode;
  hint?: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  const headingId = `${id}-title`;
  return (
    <section aria-labelledby={headingId} className={`${CARD} rr-card-in ${className}`}>
      <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 id={headingId} className="text-[14px] leading-6 font-[550] tracking-[-0.01em] text-ink">
              {title}
            </h2>
            {hint && <Hint label={`About ${typeof title === "string" ? title.toLowerCase() : "this"}`} text={hint} />}
          </div>
          {description && <p className="mt-0.5 max-w-[62ch] text-body-13 text-ink-muted">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </header>
      <div className={`pt-4 ${bodyClassName}`}>{children}</div>
    </section>
  );
}
