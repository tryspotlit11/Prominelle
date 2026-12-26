import type { Metadata } from "next";
import Link from "next/link";
import {
  BTN_PRIMARY,
  Change,
  EmptyState,
  RowTh,
  Section,
  TBody,
  TableScroll,
  Td,
  Th,
  formatDate,
  plural,
} from "@/components/app/features/ui";
import { loadBrandReport } from "@/lib/brand-report";

export const metadata: Metadata = { title: "Scan history" };

/* Scan history: one row per scan of this brand, measured exactly the way
   Overview measures it (visibility rate = answers naming you ÷ answers),
   so the two pages never show two different numbers. The old stored
   0–100 "visibility score" disagreed with Overview (82 vs 72%, 0 vs 4%)
   and was dropped here on 30 Nov. In Settings since 26 Dec: the table only,
   its first row is the latest scan. */
export default async function ScanHistoryPage() {
  /* every scan, whatever range Overview is on */
  const report = await loadBrandReport({ range: "all" });

  if (!report) {
    return (
      <div className="flex flex-col gap-6">
        <EmptyState
          title="No scans yet"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run your first scan
            </Link>
          }
        >
          A scan asks AI the buying questions your customers ask, then shows
          whether the answers name your brand, where you rank against
          competitors, and which sources the answers used.
        </EmptyState>
      </div>
    );
  }

  const { history, model } = report;
  const yourName = model.you.name;

  /* Per scan, newest first: rate, named, rank, change vs the scan before. */
  const points = [...model.timeline].reverse();
  const rows = points.map((p, i) => {
    const mine = p.values[yourName] ?? 0;
    const others = Object.entries(p.values).filter(([n, v]) => n !== yourName && v > 0);
    const prev = points[i + 1];
    const change = prev ? Math.round(mine) - Math.round(prev.values[yourName] ?? 0) : null;
    return {
      id: p.scanId,
      date: p.date,
      rate: mine,
      named: p.you.mentions,
      answers: p.you.answers,
      place: 1 + others.filter(([, v]) => v > mine).length,
      of: others.length + 1,
      change,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <Section
        id="scan-history"
        title="Scan history"
        description={`${plural(history.length, "saved scan")} of ${yourName}, newest first. Change is measured against the previous scan.`}
      >
        <TableScroll label="Scan history" minWidth="40rem">
          <thead>
            <tr>
              <Th>Scanned</Th>
              <Th align="right">Visibility rate</Th>
              <Th align="right">Change</Th>
              <Th align="right">Rank</Th>
              <Th align="right">Named in</Th>
            </tr>
          </thead>
          <TBody>
            {rows.map((r) => (
              <tr key={r.id}>
                <RowTh className="whitespace-nowrap">{formatDate(r.date)}</RowTh>
                <Td align="right">
                  <span className="numeric text-body-15 font-[550] text-ink">{Math.round(r.rate)}%</span>
                </Td>
                <Td align="right" className="whitespace-nowrap">
                  <Change value={r.change} />
                </Td>
                <Td align="right" className="numeric whitespace-nowrap">
                  #{r.place}
                  <span className="text-ink-muted"> of {r.of}</span>
                </Td>
                <Td align="right" className="numeric whitespace-nowrap">
                  {r.named}
                  <span className="text-ink-muted"> of {r.answers}</span>
                </Td>
              </tr>
            ))}
          </TBody>
        </TableScroll>
      </Section>
    </div>
  );
}
