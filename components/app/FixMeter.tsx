"use client";

import { useEffect, useState } from "react";

interface FixUsage {
  used: number;
  limit: number;
  remaining: number;
}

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

  return (
    <div className="px-5 py-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-body-13 text-ink-secondary">
          <span className="numeric font-[590] text-ink">{usage.used}</span>
          <span className="text-ink-faint">/{usage.limit}</span> fixes used this month
        </p>
        <p className="label-mono text-ink-faint">{usage.remaining} left</p>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-alt">
        <div
          className={[
            "h-full rounded-full transition-all",
            pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-accent",
          ].join(" ")}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
