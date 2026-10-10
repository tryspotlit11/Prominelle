import { redirect } from "next/navigation";

/* Account became Settings (11 Oct): profile, plan, brands and security. */
export default function AccountPage() {
  redirect("/app/settings");
}
