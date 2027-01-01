import { PRICING } from "@/lib/plans";
import { ENTITY_LINE } from "@/lib/site-data";

/* Prominelle's official public profiles. sameAs ties these to the website, so
   search engines and AI systems treat them as one entity. Add a profile here
   only once it is live and shows Prominelle. Profiles given by the founder on
   16 Dec 2026; X (@tryspotlit11) confirmed the same day. */
export const SAME_AS = [
  "https://www.linkedin.com/in/prominelle-ai-519729430/",
  "https://www.producthunt.com/products/hafiz",
  "https://www.g2.com/products/spotlit/reviews",
  "https://x.com/tryspotlit11",
  "https://dev.to/prominelle11",
];

export function orgId(base: string) {
  return `${base}/#organization`;
}

/* Organization + WebSite JSON-LD, rendered once in the root layout. */
export function siteSchema(base: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId(base),
        name: "Prominelle",
        /* Not "Spotlit": on 2 Jan 2027 ChatGPT took "Prominelle, formerly
           Spotlit" to mean usespotlit.ai, another company. */
        alternateName: ["Prominelle AI visibility", "prominelle.com"],
        disambiguatingDescription:
          "Prominelle (prominelle.com) is not related to Prominence AI (prominenceai.io), Prominara (prominara.com) or Spotlit by Dhatri AI (usespotlit.ai). Those are separate companies.",
        url: `${base}/`,
        logo: `${base}/apple-icon.png`,
        description: ENTITY_LINE,
        sameAs: SAME_AS,
      },
      {
        /* The product itself, with the same facts as /pricing. AI answers
           drop brands whose facts disagree across pages, so the price comes
           from lib/plans.ts. */
        "@type": "SoftwareApplication",
        "@id": `${base}/#software`,
        name: "Prominelle",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: `${base}/`,
        description: ENTITY_LINE,
        publisher: { "@id": orgId(base) },
        offers: {
          "@type": "Offer",
          price: String(PRICING.monthly),
          priceCurrency: "USD",
          url: `${base}/pricing`,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        name: "Prominelle",
        url: `${base}/`,
        publisher: { "@id": orgId(base) },
      },
    ],
  };
}
