import { getCurrentClaims } from "@/lib/auth";
import NavbarClient from "./NavbarClient";

export default async function Navbar() {
  const claims = await getCurrentClaims();

  return <NavbarClient isAuthenticated={Boolean(claims?.sub)} />;
}
