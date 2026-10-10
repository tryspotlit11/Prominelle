import { redirect } from "next/navigation";

/* AI crawler access and Page readiness are one page now: Site check. */
export default function MovedToSiteCheck() {
  redirect("/app/site");
}
