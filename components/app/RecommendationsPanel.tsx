"use client";

import { useEffect, useState } from "react";
import Chip from "@/components/ui/Chip";
import { focusRing } from "@/components/app/shell/styles";

interface Recommendation {
  id: string;
  sourceDomain: string;
  action: string;
  detail: string | null;
  status: string;
  scoreBefore: number | null;
  scoreAfter: number | null;
}

const STATUS_LABEL: Record<string, string> = {
  suggested: "Suggested",
  todo: "To do",
  done: "Done",
  archived: "Archived",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <Chip tone={status === "todo" || status === "done" ? "accent" : "quiet"}>
      {STATUS_LABEL[status] ?? status}
    </Chip>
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
      <div className="px-5 py-6" role="status">
        <p className="text-body-13 text-ink-muted">Loading fixes…</p>
      </div>
    );
  }

  if (recs.length === 0) {
    return (
      <div className="m-5 flex items-center justify-center rounded-xl border border-dashed border-white/[0.1] px-5 py-8 text-center">
        <p className="max-w-[46ch] text-body-13 text-ink-muted">
          No open fixes. Run a scan and we&apos;ll suggest fixes based on the
          sites AI cites that don&apos;t mention you yet.
        </p>
      </div>
    );
  }

  return (
    <ul role="list" className="divide-y divide-white/[0.06]">
      {recs.map(rec => {
        const isTodo = rec.status === "todo";
        return (
          <li key={rec.id} className="flex items-start gap-3 px-5 py-3">
            {/* 36px target around an 18px box; the label says what a click does. */}
            <button
              type="button"
              onClick={() => (rec.status === "suggested" ? markTodo(rec.id) : markDone(rec.id))}
              aria-label={
                rec.status === "suggested"
                  ? `Add to to-do: ${rec.action}`
                  : `Mark as done: ${rec.action}`
              }
              title={rec.status === "suggested" ? "Add to to-do" : "Mark as done"}
              className={`group -my-1.5 -ml-2 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg ${focusRing}`}
            >
              <span
                aria-hidden
                className={`inline-flex h-[18px] w-[18px] rounded-[5px] border transition-colors duration-150 ${
                  isTodo
                    ? "border-accent/70 bg-accent/20"
                    : "border-white/25 group-hover:border-accent"
                }`}
              />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-body-13 font-[550] text-ink">{rec.action}</p>
              {rec.detail && (
                <p className="mt-0.5 text-body-13 text-ink-muted">{rec.detail}</p>
              )}
            </div>
            <StatusBadge status={rec.status} />
          </li>
        );
      })}
    </ul>
  );
}
