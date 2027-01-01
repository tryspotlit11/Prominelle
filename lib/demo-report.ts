import type { BrandReport } from "./brand-report";
import type { DashboardScanSummary } from "./store";
import { buildReport } from "./report-metrics";
import scans from "./real-scan.json";

/* The homepage's dashboard (/demo): two real scans of Tally, a well-known
   public form builder, run with Prominelle on 1 Jan 2027 (UTC) and built by
   the SAME buildReport the signed-in Overview uses. Real questions, real
   ChatGPT answers, real pages: nothing here is typed in by hand.

   Tally is not a customer and did not ask for this; the homepage says so.
   Until 2 Jan 2027 this was a made-up brand ("Acme Email"). */

const HISTORY = scans as unknown as DashboardScanSummary[];
const LATEST = HISTORY[0];

/* "now" is the day of the scans, so the report never ages out of its range */
const NOW = new Date(LATEST.createdAt).getTime() + 60_000;

export function demoBrandReport(): BrandReport {
  return {
    model: buildReport(HISTORY, { range: "30d", kind: "all" }, NOW),
    history: HISTORY,
    latestId: LATEST.id,
    category: LATEST.category,
    repeat: {},
    focusedFromAll: false,
    brandCount: 1,
    freshness: { lastChecked: LATEST.createdAt, tracking: true, nextCheck: null, note: "Real scans, January 2027" },
    /* the demo has no stored list, so Manage stays hidden */
    client: null,
  };
}

/** What Recommendations suggested from these same scans. */
export const DEMO_MOVES = [
  { id: "demo-1", title: "Write an honest “Tally vs Jotform” page", typeLabel: "Your site", effortMin: 45 },
  { id: "demo-2", title: "Write “Jotform alternatives” with Tally in it", typeLabel: "Your site", effortMin: 45 },
  { id: "demo-3", title: "Get listed on heyflow.com", typeLabel: "Other sites", effortMin: 15 },
];

export const DEMO_CLIENT = { id: "demo", domain: LATEST.domain, displayName: LATEST.businessName, brandName: LATEST.businessName };
