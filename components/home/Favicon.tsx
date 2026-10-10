"use client";

import { useState } from "react";

/* Real site icons are the cheapest trust signal on the page — "g2.com" as
   text is a claim, G2's own mark next to it is recognition. Falls back to a
   lettered tile when the icon can't load (or for fixture brands that don't
   exist, via `letter`). */
export default function Favicon({
  domain,
  size = 18,
  letter = false,
  tone = "neutral",
  className = "",
}: {
  domain: string;
  size?: number;
  letter?: boolean;
  tone?: "neutral" | "accent";
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  /* white backing only once the icon has painted: an empty white square
     while a lazy icon loads read as a broken image */
  const [loaded, setLoaded] = useState(false);
  const box = { width: size, height: size };

  if (letter || failed) {
    return (
      <span
        aria-hidden
        style={{ ...box, fontSize: Math.round(size * 0.55) }}
        className={`inline-flex shrink-0 items-center justify-center rounded-[5px] font-[600] uppercase ${
          tone === "accent"
            ? "bg-spot/20 text-spot"
            : "bg-white/[0.08] text-ink-secondary"
        } ${className}`}
      >
        {domain.replace(/^www\./, "").charAt(0)}
      </span>
    );
  }

  return (
    <span
      aria-hidden
      style={box}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[5px] p-[2px] transition-colors duration-300 ${loaded ? "bg-white" : "bg-white/[0.08]"} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/api/favicon?domain=${encodeURIComponent(domain.replace(/^www\./, ""))}`}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        fetchPriority="low"
        decoding="async"
        onError={() => setFailed(true)}
        onLoad={() => setLoaded(true)}
        ref={(img) => {
          if (img?.complete && img.naturalWidth > 0) setLoaded(true);
        }}
        className={`h-full w-full object-contain transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </span>
  );
}
