"use client";

import type { ReactNode } from "react";
import type { ScanDelta } from "@/lib/deltas";

/* Scan-over-scan changes in one calm line. Every change carries an arrow
   and words ("up", "lost", "new"), so the meaning never depends on colour. */
export default function DeltaBanner({ delta }: { delta: ScanDelta }) {
  const lost = delta.summary.lost;
  const gained = delta.summary.new;
  const scoreChange = delta.scoreDelta;

  if (lost === 0 && gained === 0 && scoreChange === 0) return null;

  const previousDate = delta.previousScanDate
    ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
        new Date(delta.previousScanDate),
      )
    : "the last scan";

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[16px] border border-white/[0.07] bg-white/[0.02] px-5 py-3.5">
      <p className="text-body-13 font-[500] text-ink-secondary">
        Since {previousDate}
      </p>

      <ul role="list" className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {scoreChange !== 0 && (
          <Item tone={scoreChange > 0 ? "up" : "down"}>
            Score {scoreChange > 0 ? "up" : "down"} {Math.abs(scoreChange)}
          </Item>
        )}

        {gained > 0 && (
          <Item tone="up">
            {gained} new source{gained === 1 ? "" : "s"}
          </Item>
        )}

        {lost > 0 && (
          <Item tone="down">
            {lost} source{lost === 1 ? "" : "s"} lost
          </Item>
        )}

        {delta.summary.increased > 0 && (
          <Item tone="neutral">{delta.summary.increased} cited more</Item>
        )}

        {delta.summary.decreased > 0 && (
          <Item tone="neutral">{delta.summary.decreased} cited less</Item>
        )}

        <Item tone="neutral">{delta.summary.stable} unchanged</Item>
      </ul>
    </div>
  );
}

function Item({
  tone,
  children,
}: {
  tone: "up" | "down" | "neutral";
  children: ReactNode;
}) {
  const color =
    tone === "up" ? "text-accent" : tone === "down" ? "text-danger" : "text-ink-muted";
  return (
    <li className={`numeric flex items-center gap-1.5 text-body-13 ${color}`}>
      {tone !== "neutral" && (
        <span aria-hidden className="text-[10px]">
          {tone === "up" ? "▲" : "▼"}
        </span>
      )}
      <span className={tone === "neutral" ? "" : "font-[500]"}>{children}</span>
    </li>
  );
}
