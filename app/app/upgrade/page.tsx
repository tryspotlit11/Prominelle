import { redirect } from "next/navigation";

/* There are no paid plans yet (30 Sep), so there is nothing to upgrade to.
   Old links (and any lock that might one day point here) land on the
   dashboard instead of a page about features that are not for sale. */
export default function UpgradePage() {
  redirect("/app");
}
