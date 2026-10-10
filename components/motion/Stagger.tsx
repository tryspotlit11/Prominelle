import type { ReactNode } from "react";

/* The parent is just a container; each item reveals on its own scroll
   position (CSS view timeline, globals.css section 6), which staggers a grid
   naturally as it enters — with no JS and no motion runtime. */
export function Stagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`reveal ${className}`}>{children}</div>;
}
