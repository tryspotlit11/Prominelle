/* The header's signed-in state on static marketing pages.

   Their HTML is the same for everyone, and /api/me answers ~1s after the
   page paints, so a signed-in visitor used to see "Sign in / Scan free"
   flash before "R / Dashboard". A small hint in localStorage fixes that:
   VIEWER_HINT_SCRIPT (inlined in <head>, runs before first paint) marks
   <html data-auth="in"> and the header shows the signed-in slot right away.
   /api/me still decides; it rewrites or clears the hint.

   The hint is a UI hint only, never a credential: nothing trusts it. */

export const VIEWER_HINT_KEY = "spotlit:viewer";

export type ViewerHint = { name: string | null; email: string | null };

export function initialOf(name?: string | null, email?: string | null) {
  return ((name || email || "?").trim().charAt(0) || "?").toUpperCase();
}

export function readViewerHint(): ViewerHint | null {
  try {
    const v = JSON.parse(localStorage.getItem(VIEWER_HINT_KEY) || "null");
    return v && typeof v === "object" ? { name: v.name ?? null, email: v.email ?? null } : null;
  } catch {
    return null;
  }
}

export function saveViewerHint(hint: ViewerHint) {
  try {
    localStorage.setItem(VIEWER_HINT_KEY, JSON.stringify(hint));
  } catch {}
  document.documentElement.dataset.auth = "in";
  document.documentElement.style.setProperty("--viewer-initial", JSON.stringify(initialOf(hint.name, hint.email)));
}

export function clearViewerHint() {
  try {
    localStorage.removeItem(VIEWER_HINT_KEY);
  } catch {}
  document.documentElement.dataset.auth = "out";
}

/* Runs in <head> before paint. Kept tiny and dependency-free. */
export const VIEWER_HINT_SCRIPT = `try{var v=JSON.parse(localStorage.getItem(${JSON.stringify(VIEWER_HINT_KEY)})||"null");if(v){var d=document.documentElement,s=((v.name||v.email||"?").trim().charAt(0)||"?").toUpperCase();d.dataset.auth="in";d.style.setProperty("--viewer-initial",JSON.stringify(s))}}catch(e){}`;
