"use client";

import { useEffect, useState } from "react";

interface Recommendation {
  id: string;
  sourceDomain: string;
  action: string;
  detail: string | null;
  status: string;
  scoreBefore: number | null;
  scoreAfter: number | null;
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    suggested: "bg-accent-soft text-accent",
    todo: "bg-amber-500/10 text-amber-500",
    done: "bg-emerald-500/10 text-emerald-500",
    archived: "bg-surface-alt text-ink-faint",
  };

  return (
    <span className={`label-mono px-2 py-0.5 ${styles[status] || styles.suggested}`}>
      {status}
    </span>
  );
}

export default function RecommendationsPanel({ domain }: { domain: string }) {
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/recommendations?domain=${encodeURIComponent(domain)}&status=suggested,todo`)
      .then(r => r.json())
      .then(data => setRecs(data.recommendations || []))
      .catch(() => setRecs([]))
      .finally(() => setLoading(false));
  }, [domain]);

  const markTodo = async (id: string) => {
    await fetch("/api/recommendations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "todo" }),
    });
    setRecs(prev => prev.map(r => (r.id === id ? { ...r, status: "todo" } : r)));
  };

  const markDone = async (id: string) => {
    await fetch("/api/recommendations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "done" }),
    });
    setRecs(prev => prev.filter(r => r.id !== id));
  };

  if (loading) {
    return (
      <div className="px-5 py-6">
        <p className="text-body-13 text-ink-faint">Loading recommendations...</p>
      </div>
    );
  }

  if (recs.length === 0) {
    return (
      <div className="flex items-center justify-center border border-dashed border-hairline-strong px-5 py-10 text-center">
        <p className="max-w-[42ch] text-body-13 text-ink-muted">
          No open recommendations. Run a scan to generate fix suggestions based on your citation gaps.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-hairline">
      {recs.map(rec => (
        <div key={rec.id} className="flex items-start gap-3 px-5 py-3.5">
          <button
            onClick={() => rec.status === "suggested" ? markTodo(rec.id) : markDone(rec.id)}
            className={[
              "mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-sm border transition-colors",
              rec.status === "todo"
                ? "border-amber-500 bg-amber-500/20"
                : "border-ink-faint/40 hover:border-accent",
            ].join(" ")}
            title={rec.status === "suggested" ? "Add to todo" : "Mark done"}
          />
          <div className="min-w-0 flex-1">
            <p className="text-body-13 font-[590] text-ink">{rec.action}</p>
            {rec.detail && (
              <p className="mt-0.5 text-body-13 text-ink-muted">{rec.detail}</p>
            )}
          </div>
          <StatusBadge status={rec.status} />
        </div>
      ))}
    </div>
  );
}
