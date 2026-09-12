"use client";

import { useState } from "react";
import type { Client } from "@/lib/clients";
import type { RescanRun } from "@/lib/rescan";

interface Row {
  client: Client;
  lastRun: RescanRun | null;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function nextRun(lastRescanAt: string | null): string {
  if (!lastRescanAt) return "Next Monday";
  const d = new Date(lastRescanAt);
  d.setDate(d.getDate() + 7);
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
}

function StatusChip({ run }: { run: RescanRun | null }) {
  if (!run) {
    return (
      <span className="label-mono rounded-sm bg-surface-alt px-2 py-0.5 text-ink-faint">
        never run
      </span>
    );
  }

  const map: Record<string, string> = {
    scanned: "bg-accent-soft text-accent",
    scanned_emailed: "bg-emerald-500/10 text-emerald-500",
    error: "bg-red-400/10 text-red-400",
    skipped: "bg-surface-alt text-ink-faint",
  };

  const label =
    run.status === "scanned_emailed" ? "emailed" : run.status;

  return (
    <span
      className={`label-mono rounded-sm px-2 py-0.5 ${map[run.status] ?? map.skipped}`}
    >
      {label}
    </span>
  );
}

function Toggle({
  on,
  disabled,
  onChange,
}: {
  on: boolean;
  disabled: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        on ? "bg-accent" : "bg-surface-alt"
      }`}
    >
      <span
        className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform"
        style={{ transform: on ? "translateX(18px)" : "translateX(2px)" }}
      />
    </button>
  );
}

export default function SchedulePanel({
  rows,
  canTrack,
}: {
  rows: Row[];
  canTrack: boolean;
}) {
  const [state, setState] = useState(rows);
  const [busy, setBusy] = useState<string | null>(null);

  const toggle = async (clientId: string, next: boolean) => {
    setBusy(clientId);
    const res = await fetch("/api/clients", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: clientId, trackingEnabled: next }),
    });
    setBusy(null);
    if (!res.ok) return;

    setState(prev =>
      prev.map(r =>
        r.client.id === clientId
          ? { ...r, client: { ...r.client, trackingEnabled: next } }
          : r,
      ),
    );
  };

  if (state.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-card border border-dashed border-hairline-strong px-5 py-16 text-center">
        <div>
          <p className="text-body-15 font-[510] text-ink-muted">
            No brands yet
          </p>
          <p className="mt-1 max-w-[42ch] text-body-13 text-ink-faint">
            Run a scan and the domain becomes a brand you can track. Tracking
            re-runs the same frozen questions every week and emails you what
            moved.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-card border border-hairline">
      <table className="w-full min-w-[680px] border-collapse">
        <thead>
          <tr className="border-b border-hairline">
            {["Brand", "Weekly tracking", "Last run", "Next run", "Result"].map(
              h => (
                <th
                  key={h}
                  className="label-mono px-5 py-3 text-left font-normal text-ink-faint"
                >
                  {h}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {state.map(({ client, lastRun }) => (
            <tr
              key={client.id}
              className="border-b border-hairline last:border-b-0"
            >
              <td className="px-5 py-3">
                <p className="text-body-13 font-[510] text-ink">
                  {client.brandName || client.domain}
                </p>
                <p className="text-[11px] text-ink-faint">{client.domain}</p>
              </td>

              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <Toggle
                    on={client.trackingEnabled}
                    disabled={!canTrack || busy === client.id}
                    onChange={v => toggle(client.id, v)}
                  />
                  {!canTrack && (
                    <a
                      href="/app/upgrade?feature=tracking"
                      className="label-mono text-accent hover:underline"
                    >
                      upgrade
                    </a>
                  )}
                </div>
              </td>

              <td className="px-5 py-3 text-body-13 tabular-nums text-ink-secondary">
                {formatDate(client.lastRescanAt)}
              </td>

              <td className="px-5 py-3 text-body-13 tabular-nums text-ink-secondary">
                {client.trackingEnabled ? nextRun(client.lastRescanAt) : "—"}
              </td>

              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <StatusChip run={lastRun} />
                  {lastRun?.scoreDelta != null && (
                    <span
                      className={`label-mono tabular-nums ${
                        lastRun.scoreDelta > 0
                          ? "text-emerald-500"
                          : lastRun.scoreDelta < 0
                            ? "text-red-400"
                            : "text-ink-faint"
                      }`}
                    >
                      {lastRun.scoreDelta > 0 ? "+" : ""}
                      {lastRun.scoreDelta}
                    </span>
                  )}
                </div>
                {lastRun?.error && (
                  <p className="mt-1 max-w-[32ch] truncate text-[11px] text-red-400">
                    {lastRun.error}
                  </p>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
