/* Number and date formatting shared by server pages and client charts.
   Kept out of any "use client" file so server code gets real functions. */

/* A round axis maximum at or above `v`: 10, 20, 25, 50, 75, 100. */
export function niceMax(v: number) {
  for (const step of [10, 20, 25, 50, 75, 100]) if (v <= step) return step;
  return Math.ceil(v / 50) * 50;
}

/* The same for plain counts: always 4 whole steps (0, 1, 2, 3, 4 · 0, 5, 10…). */
export function niceCount(v: number) {
  for (let unit = 1; ; unit *= 10) for (const s of [1, 2, 5]) if (v <= s * unit * 4) return s * unit * 4;
}

/* Pinned to UTC: the server renders in UTC and the browser in the reader's
   zone, and a date near midnight would differ between the two (React #418). */
export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

/* 0 → "0%", 0.4 → "0.4%", 12.6 → "13%". */
export function pct(v: number, digits = 0) {
  return `${v.toFixed(v > 0 && v < 1 ? 1 : digits)}%`;
}

/* A brand's value for one ranking metric: "63%", "#2.4", "—". */
export function metricValue(
  b: { coverage: number; share: number; avgPosition: number | null },
  m: "coverage" | "share" | "avgPosition",
) {
  if (m === "avgPosition") return b.avgPosition === null ? "—" : `#${b.avgPosition.toFixed(1)}`;
  return pct(b[m]);
}

/* "just now", "3 hours ago", "2 days ago", then a date. */
export function ago(iso: string, now = Date.now()) {
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.round(hours / 24);
  if (days < 14) return `${days} ${days === 1 ? "day" : "days"} ago`;
  return shortDate(iso);
}

/* The full page of one prompt. */
export function promptHref(key: string) {
  return `/app/prompts/${encodeURIComponent(key)}`;
}
