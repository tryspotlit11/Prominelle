"use client";

import { useEffect, useState } from "react";

interface FixUsage {
  used: number;
  limit: number;
  remaining: number;
}

/* Fix allowance for the month. The sentence carries the numbers; the bar
   is decoration (hidden from assistive tech) and never animates. */
export default function FixMeter() {
  const [usage, setUsage] = useState<FixUsage | null>(null);

  useEffect(() => {
    fetch("/api/recommendations/usage")
      .then(r => r.json())
      .then(setUsage)
      .catch(() => setUsage(null));
  }, []);

  if (!usage) return null;

  const pct = Math.min(100, Math.round((usage.used / Math.max(1, usage.limit)) * 100));
  const nearLimit = pct >= 90;

  return (
    <div className="px-5 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="numeric text-body-13 text-ink-secondary">
          <span className="font-[550] text-ink">{usage.used}</span> of{" "}
          {usage.limit} fixes used this month
        </p>
        <p className={`numeric text-body-13 ${nearLimit ? "text-danger" : "text-ink-muted"}`}>
          {usage.remaining} left{nearLimit ? " · almost at your limit" : ""}
        </p>
      </div>
      <div aria-hidden className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full ${nearLimit ? "bg-danger" : "bg-accent"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
