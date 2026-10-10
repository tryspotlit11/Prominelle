import { redirect } from "next/navigation";

/* Upgrade links (plan limits, locks) land on Settings → Plan & usage,
   where Free and Pro sit side by side with the Polar checkout. */
export default function UpgradePage() {
  redirect("/app/settings/plan#plans");
}
