import { redirect } from "next/navigation";

/* Scan history lives in Settings since 26 Dec 2026; old links still work. */
export default function ReportsPage() {
  redirect("/app/settings/history");
}
