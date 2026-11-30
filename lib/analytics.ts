/* Send a GA4 event when the GA tag is on the page (production only, and
   not for a browser opted out with ?notrack=1). Safe to call anywhere. */
export function track(name: string, params?: Record<string, string | number>) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === "function") gtag("event", name, params ?? {});
}
