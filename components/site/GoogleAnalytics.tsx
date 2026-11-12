import Script from "next/script";

/* Google Analytics 4 (property "Spotlit website", added 12 Nov).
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

const INIT = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: ${JSON.stringify(CONSENT_REGIONS)} });
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
gtag('js', new Date());
gtag('config', '${GA_ID}');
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
