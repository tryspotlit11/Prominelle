import type { ScanPreview } from "./scan-setup";

/* The confirmed setup, kept in the browser between the flow's steps and
   across sign-up. localStorage rather than sessionStorage: the email
   confirmation link opens in a new tab, and the setup must still be there.
   Entries expire after a day so a stale setup never runs by surprise. */

const TTL_MS = 24 * 60 * 60 * 1000;
/* v2: setups gained market, domains and switchable prompts (29 Sep); an
   older saved shape is simply ignored and the site is read again */
const key = (domain: string) => `rr-scan2:${domain}`;

export function loadPreview(domain: string): ScanPreview | null {
  try {
    const raw = localStorage.getItem(key(domain));
    if (!raw) return null;
    const { savedAt, preview } = JSON.parse(raw) as { savedAt: number; preview: ScanPreview };
    if (!preview || !Array.isArray(preview.prompts) || !preview.market || Date.now() - savedAt > TTL_MS) {
      localStorage.removeItem(key(domain));
      return null;
    }
    return { ...preview, domains: preview.domains ?? {} };
  } catch {
    return null;
  }
}

export function savePreview(preview: ScanPreview) {
  try {
    localStorage.setItem(key(preview.domain), JSON.stringify({ savedAt: Date.now(), preview }));
  } catch {
    /* private mode: the flow still works, Back just re-reads the site */
  }
}

/** Once a scan has produced a report, the setup has done its job. */
export function clearPreview(domain: string) {
  try {
    localStorage.removeItem(key(domain));
  } catch {
    /* nothing to clear */
  }
}
