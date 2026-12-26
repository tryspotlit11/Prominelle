import { redirect } from "next/navigation";

/* Facts is a tab of Recommendations since 23 Dec. Old links keep working. */
export default function FactsPage() {
  redirect("/app/moves?tab=facts");
}
