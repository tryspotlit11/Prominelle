import type { CSSProperties, ReactNode } from "react";

/* The hero headline is the page's LCP element, so it must paint in the very
   first frame. The old GSAP SplitText line-mask kept it hidden until webfonts
   AND hydration landed (~8s LCP on a throttled phone). Now it is server-
   rendered text with a CSS rise that starts all-but-opaque (.rise-lcp,
   globals.css section 6) — same feel, zero JS. */
export default function SplitHeadline({
  children,
  className = "",
  delay = 0,
  as: Tag = "h1",
}: {
  children: ReactNode;
  className?: string;
  /** seconds, matching the old GSAP API */
  delay?: number;
  as?: "h1" | "h2" | "p";
}) {
  return (
    <Tag
      className={`rise-lcp ${className}`}
      style={delay ? ({ "--rise-delay": `${Math.round(delay * 1000)}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
