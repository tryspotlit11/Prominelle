import { redirect } from "next/navigation";

/* Get listed is a tab of Recommendations since 23 Dec. Old links keep working. */
export default function ListedPage() {
  redirect("/app/moves?tab=listed");
}
