"use client";

import { useState } from "react";
import type { ScanDelta, DeltaStatus, SourceDelta } from "@/lib/deltas";

const TABS: { key: DeltaStatus; label: string; color: string }[] = [
  { key: "lost", label: "Lost", color: "text-red-500" },
  { key: "new", label: "New", color: "text-emerald-500" },
  { key: "increased", label: "Increased", color: "text-blue-400" },
  { key: "decreased", label: "Decreased", color: "text-amber-500" },
  { key: "stable", label: "Stable", color: "text-ink-muted" },
];

function statusDot(status: DeltaStatus) {
  switch (status) {
    case "new":
      return "bg-emerald-500";
    case "increased":
      return "bg-blue-400";
    case "stable":
      return "bg-ink-faint/40";
    case "decreased":
      return "bg-amber-500";
    case "lost":
      return "bg-red-500";
  }
}

function Arrow({ status }: { status: DeltaStatus }) {
  switch (status) {
    case "new":
      return <span className="text-emerald-500">+</span>;
    case "increased":
      return <span className="text-blue-400">↑</span>;
    case "decreased":
      return <span className="text-amber-500">↓</span>;
    case "lost":
      return <span className="text-red-500">−</span>;
    default:
      return <span className="text-ink-faint">—</span>;
  }
}

function SourceRow({ s }: { s: SourceDelta }) {
  return (
    <div className="flex items-center gap-3 px-5 py-3">
      <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${statusDot(s.status)}`} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-body-13 font-[590] text-ink">
          {s.domain}
        </p>
        {s.titles[0] && (
          <p className="mt-0.5 truncate text-body-13 text-ink-muted">
            {s.titles[0]}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 text-body-13 tabular-nums">
        <Arrow status={s.status} />
        <span className="text-ink-secondary">
          {s.previousCitationCount} → {s.citationCount}
        </span>
      </div>
    </div>
  );
}

export default function DeltaTabs({ delta }: { delta: ScanDelta }) {
  const [active, setActive] = useState<DeltaStatus>("lost");

  const filtered = delta.sourceDelta.filter(s => s.status === active);

  const previousDate = delta.previousScanDate
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
      }).format(new Date(delta.previousScanDate))
    : "previous scan";

  return (
    <div>
      <div className="flex items-center gap-1 border-b border-hairline px-5">
        {TABS.map(tab => {
          const count = delta.summary[tab.key];
          const isActive = active === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActive(tab.key)}
              className={[
                "relative cursor-pointer px-3 py-2.5 text-body-13 transition-colors",
                isActive
                  ? `font-[590] ${tab.color}`
                  : "text-ink-faint hover:text-ink-muted",
              ].join(" ")}
            >
              {tab.label}
              {count > 0 && (
                <span className="label-mono ml-1">{count}</span>
              )}
              {isActive && (
                <span className="absolute inset-x-0 bottom-0 h-px bg-current" />
              )}
            </button>
          );
        })}
      </div>

      <div className="px-5 py-3">
        <p className="text-body-13 text-ink-faint">
          vs {previousDate} · score {delta.scoreDelta >= 0 ? "+" : ""}{delta.scoreDelta} · rank {delta.rankDelta >= 0 ? "+" : ""}{delta.rankDelta}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="px-5 py-6">
          <p className="text-center text-body-13 text-ink-faint">
            No {active} sources since {previousDate}.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-hairline">
          {filtered.map(s => (
            <SourceRow key={s.domain} s={s} />
          ))}
        </div>
      )}

      {active === "lost" && filtered.length > 0 && (
        <div className="border-t border-hairline px-5 py-3">
          <p className="text-body-13 text-red-500/80">
            These sources cited AI answers about your category last scan but not this one.
            If you were mentioned on them, that visibility is gone.
          </p>
        </div>
      )}
    </div>
  );
}
