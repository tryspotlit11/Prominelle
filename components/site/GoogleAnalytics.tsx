import Script from "next/script";

/* Google Analytics 4 (property "Prominelle website", added 12 Nov).
   Consent Mode: visitors from the EEA, UK and Switzerland default to
   "denied", so no analytics cookies are set for them (Google still gets
   cookieless pings). Everyone else is "granted". There is no cookie
   banner yet; add one before asking EU/UK visitors for consent.
   Production only, so local dev visits are not counted. */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-4LCJJDE4K9";

const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IS", "IE", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO",
  "SK", "SI", "ES", "SE", "GB", "CH",
];

/* Founder opt-out: open any page once with ?notrack=1 to stop GA in that
   browser for good (saved in localStorage); ?notrack=0 turns it back on.
   Backs up the GA "Internal Traffic" IP filter, which misses new IPs. */
const INIT = `
try {
  var nt = new URLSearchParams(location.search).get('notrack');
  if (nt === '1') localStorage.setItem('spotlit_notrack', '1');
  if (nt === '0') localStorage.removeItem('spotlit_notrack');
  if (localStorage.getItem('spotlit_notrack') === '1') window['ga-disable-${GA_ID}'] = true;
} catch (e) {}
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: ${JSON.stringify(CONSENT_REGIONS)} });
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
gtag('js', new Date());
gtag('config', '${GA_ID}');
/* Key events. Scan events are sent from ScanFlow (lib/analytics.ts). */
document.addEventListener('click', function (e) {
  var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
  if (!a) return;
  var h = a.getAttribute('href') || '';
  if (h.indexOf('/api/billing/checkout') === 0) gtag('event', 'begin_checkout', { plan: 'pro', interval: h.indexOf('year') > -1 ? 'year' : 'month' });
  if (h.indexOf('/auth/google') === 0 && location.pathname.indexOf('/auth/sign-up') === 0) gtag('event', 'sign_up', { method: 'google' });
}, true);
try {
  if (location.pathname === '/app/settings/plan' && /[?&]checkout=success/.test(location.search) && !sessionStorage.getItem('sp_purchase')) {
    sessionStorage.setItem('sp_purchase', '1');
    gtag('event', 'purchase', { currency: 'USD', transaction_id: 'polar-' + Date.now() });
  }
} catch (e) {}
`;

export default function GoogleAnalytics() {
  if (process.env.NODE_ENV !== "production" || !GA_ID) return null;
  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">{INIT}</Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
    </>
  );
}
