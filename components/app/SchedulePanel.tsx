"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BTN_PRIMARY,
  Change,
  DomainLabel,
  EmptyState,
  FOCUS,
  LINK,
  RowTh,
  Section,
  StatusPill,
  TBody,
  TableScroll,
  Td,
  Th,
  type Tone,
} from "@/components/app/features/ui";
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
    timeZone: "UTC",
  });
}

/* The re-scan job runs every day at 06:00 UTC (vercel.json) and takes any
   tracked brand last re-scanned 7+ days ago — not "every Monday". */
function nextRun(lastRescanAt: string | null): string {
  if (!lastRescanAt) return "Within a day";
  const d = new Date(lastRescanAt);
  d.setDate(d.getDate() + 7);
  if (d.getTime() <= Date.now()) return "Within a day";
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short", timeZone: "UTC" });
}

const RUN_STATUS: Record<string, { tone: Tone; label: string }> = {
  scanned: { tone: "good", label: "Re-scanned" },
  scanned_emailed: { tone: "good", label: "Re-scanned · emailed" },
  error: { tone: "bad", label: "Failed" },
  skipped: { tone: "neutral", label: "Skipped" },
};

function RunStatus({ run }: { run: RescanRun | null }) {
  if (!run) return <StatusPill tone="neutral">Not run yet</StatusPill>;
  const s = RUN_STATUS[run.status] ?? { tone: "neutral" as Tone, label: run.status };
  return <StatusPill tone={s.tone}>{s.label}</StatusPill>;
}

/* An on/off switch with a 36px+ target and a visible On/Off word, so the
   state never depends on the track colour. It snaps — no slide animation. */
function Toggle({
  on,
  disabled,
  label,
  onChange,
}: {
  on: boolean;
  disabled: boolean;
  label: string;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`group inline-flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[10px] px-1.5 -mx-1.5 text-body-13 font-[500] disabled:cursor-not-allowed ${FOCUS}`}
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full border transition-colors duration-150 group-disabled:opacity-50 ${
          on ? "border-accent bg-accent" : "border-white/20 bg-white/[0.06]"
        }`}
      >
        <span
          className={`absolute h-4 w-4 rounded-full ${on ? "left-[19px] bg-bg" : "left-[3px] bg-ink-muted"}`}
        />
      </span>
      <span aria-hidden="true" className={on ? "text-ink" : "text-ink-muted"}>
        {on ? "On" : "Off"}
      </span>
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
  const [message, setMessage] = useState("");

  const toggle = async (clientId: string, next: boolean) => {
    const name =
      state.find((r) => r.client.id === clientId)?.client.brandName ||
      state.find((r) => r.client.id === clientId)?.client.domain ||
      "this brand";
    setBusy(clientId);
    setMessage("");
    let res: Response;
    try {
      res = await fetch("/api/clients", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: clientId, trackingEnabled: next }),
      });
    } catch {
      setBusy(null);
      setMessage(`Couldn't update weekly re-scans for ${name}. Check your connection and try again.`);
      return;
    }
    setBusy(null);
    if (!res.ok) {
      setMessage(`Couldn't update weekly re-scans for ${name}. Please try again.`);
      return;
    }

    setState(prev =>
      prev.map(r =>
        r.client.id === clientId
          ? { ...r, client: { ...r.client, trackingEnabled: next } }
          : r,
      ),
    );
    setMessage(`Weekly re-scans turned ${next ? "on" : "off"} for ${name}.`);
  };

  if (state.length === 0) {
    return (
      <EmptyState
        title="No brands yet"
        action={
          <Link href="/scan" className={BTN_PRIMARY}>
            Run your first scan
          </Link>
        }
      >
        Run a scan and its website becomes a brand you can monitor. Weekly
        re-scans ask the same questions every 7 days, so changes are easy to
        compare.
      </EmptyState>
    );
  }

  /* a free account's first brand is saved with tracking on, but free plans
     get no re-scans (lib/rescan.ts): never show it as on */
  const onCount = canTrack ? state.filter((r) => r.client.trackingEnabled).length : 0;

  return (
    <Section
      id="monitored-brands"
      title="Your brands"
      description={`Weekly re-scans are on for ${onCount} of ${state.length} ${state.length === 1 ? "brand" : "brands"}.`}
    >
      <p role="status" aria-live="polite" className="sr-only">
        {message}
      </p>
      {message.startsWith("Couldn't") && (
        <p className="mx-5 mb-4 rounded-[12px] border border-danger/30 bg-danger/[0.06] px-4 py-3 text-body-13 text-danger sm:mx-6">
          {message}
        </p>
      )}
      <TableScroll label="Weekly re-scans by brand" minWidth="46rem">
        <thead>
          <tr>
            <Th>Brand</Th>
            <Th>Weekly re-scan</Th>
            <Th>Last re-scan</Th>
            <Th>Next re-scan</Th>
            <Th>Last result</Th>
          </tr>
        </thead>
        <TBody>
          {state.map(({ client, lastRun }) => {
            const name = client.brandName || client.domain;
            return (
              <tr key={client.id}>
                <RowTh>
                  <DomainLabel
                    domain={client.domain}
                    name={client.brandName || undefined}
                  />
                </RowTh>

                <Td>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Toggle
                      on={canTrack && client.trackingEnabled}
                      disabled={!canTrack || busy === client.id}
                      label={`Weekly re-scan for ${name}`}
                      onChange={v => toggle(client.id, v)}
                    />
                    {!canTrack && (
                      <a
                        href="/app/upgrade?feature=tracking"
                        className={`inline-flex min-h-9 items-center text-body-13 ${LINK}`}
                      >
                        Upgrade
                        <span className="sr-only"> to turn on weekly re-scans</span>
                      </a>
                    )}
                  </div>
                </Td>

                <Td className="numeric whitespace-nowrap">{formatDate(client.lastRescanAt)}</Td>

                <Td className="numeric whitespace-nowrap">
                  {canTrack && client.trackingEnabled ? nextRun(client.lastRescanAt) : "—"}
                </Td>

                <Td>
                  <div className="flex flex-wrap items-center gap-2">
                    <RunStatus run={lastRun} />
                    {lastRun?.scoreDelta != null && <Change value={lastRun.scoreDelta} />}
                  </div>
                  {lastRun?.error && (
                    <p className="mt-1.5 line-clamp-2 max-w-[32ch] text-body-13 text-danger" title={lastRun.error}>
                      {lastRun.error}
                    </p>
                  )}
                </Td>
              </tr>
            );
          })}
        </TBody>
      </TableScroll>
    </Section>
  );
}
