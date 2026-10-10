"use client";

import Favicon from "@/components/home/Favicon";

/* A brand's real logo when we know its website, a lettered tile when we
   don't. Never a guessed logo — a wrong mark is worse than a letter. */
export default function BrandLogo({
  name,
  domain,
  size = 20,
  you = false,
  className = "",
}: {
  name: string;
  domain: string | null;
  size?: number;
  you?: boolean;
  className?: string;
}) {
  if (domain) return <Favicon domain={domain} size={size} className={className} />;
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: Math.round(size * 0.5) }}
      className={`inline-flex shrink-0 items-center justify-center rounded-[5px] font-[600] uppercase ${
        you ? "bg-spot/20 text-spot" : "bg-white/[0.09] text-ink-secondary"
      } ${className}`}
    >
      {name.trim().charAt(0) || "?"}
    </span>
  );
}
