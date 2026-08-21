import { getCurrentClaims, getCurrentProfile } from "@/lib/auth";
import NavbarClient from "./NavbarClient";

export default async function Navbar() {
  const claims = await getCurrentClaims();
  const viewer = claims?.sub ? await getCurrentProfile() : null;

  return (
    <NavbarClient
      isAuthenticated={Boolean(claims?.sub)}
      profileName={viewer?.profile?.full_name ?? null}
      email={viewer?.user.email ?? null}
    />
  );
}
