import type { ReactNode } from "react";

/* Duplicate the track exactly once and translate -50% — any other ratio
   makes the loop visibly seam. The second copy is aria-hidden so screen
   readers don't announce the list twice. */
export default function Marquee({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`marquee ${className}`}>
      <div className="marquee-track">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
