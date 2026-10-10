import NavbarClient from "./NavbarClient";

/* Deliberately reads no cookies: doing so here opted every marketing page
   out of static rendering (a server render per visitor). The signed-in
   state is resolved in the browser via /api/me instead. Pages that are
   dynamic anyway (reports) render NavbarClient with the viewer directly. */
export default function Navbar({ floating = true }: { floating?: boolean }) {
  return <NavbarClient floating={floating} />;
}
