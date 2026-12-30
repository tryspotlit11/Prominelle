"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

/* Microsoft Clarity (project "Prominelle", added 30 Dec 2026): heatmaps,
   visit recordings and which of our pages AI answers cite.
   - No cookies for anyone: consent is sent as "denied" before the tag loads,
     so Clarity runs in its cookieless mode and no banner is needed for it.
   - Never loaded on private pages. If someone moves from a public page into
     one, the text there is masked (data-clarity-mask in their layouts).
   - Production only, and off in a browser opted out with ?notrack=1. */
const CLARITY_ID = "1016e9ixizi";
const PRIVATE = /^\/(app|auth|oauth|report|s|scan)(\/|$)/;

const INIT = `
(function () {
  try { if (localStorage.getItem('spotlit_notrack') === '1' || new URLSearchParams(location.search).get('notrack') === '1') return; } catch (e) {}
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.clarity.ms/tag/${CLARITY_ID}';
  document.head.appendChild(s);
})();
`;

export default function Clarity() {
  const path = usePathname();
  if (process.env.NODE_ENV !== "production" || PRIVATE.test(path ?? "")) return null;
  return <Script id="clarity-init" strategy="lazyOnload">{INIT}</Script>;
}
