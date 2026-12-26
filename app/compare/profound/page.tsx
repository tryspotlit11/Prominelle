import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/chrome/Footer";
import Navbar from "@/components/chrome/Navbar";
import { CTA, FACTS } from "@/lib/site-data";

const TITLE = "Prominelle vs Profound";
const INTRO =
  "Pick Prominelle if you’re a marketer who wants to see whether ChatGPT recommends your brand, starting with a free scan. Pick Profound if your team needs daily tracking across several AI engines and tools to run marketing workflows at scale.";
const PROFOUND_PRICING = "https://www.tryprofound.com/pricing";
const PROFOUND_INTEGRATIONS = "https://www.tryprofound.com/integrations";
const sourceLink = "underline decoration-white/25 underline-offset-4 hover:text-ink hover:decoration-white";

export const metadata: Metadata = {
  title: TITLE,
  description: "Compare Prominelle and Profound on pricing, free access, AI tracking, and integrations. See which tool fits your team.",
  alternates: { canonical: "/compare/profound" },
};

const rows = [
  ["Price", FACTS.price, "Custom Enterprise pricing. Profound’s public brand pricing page gives no fixed rate."],
  ["Free plan", FACTS.priceDetail + ". Weekly tracking is on Pro.", "No free plan or trial listed on the current pricing page for brands."],
  [
    "Main features",
    "ChatGPT mentions, competitor recommendations, and cited pages. Pro adds weekly tracking and suggested fixes with before-and-after results.",
    "Daily tracking across up to 11 answer engines. Also offers prompt-volume data, AI crawler analytics, and marketing workflows.",
  ],
  [
    "Integrations",
    "Export drafts for your website or CMS. Publishing happens in your own tools.",
    "CMS connections such as WordPress, Webflow, and Contentful. Analytics connections include Google Analytics and Cloudflare.",
  ],
  ["Who it’s for", "Marketers focused on ChatGPT visibility.", "Enterprise marketing teams that need several AI engines, shared workflows, and dedicated support."],
];

export default function ProfoundComparisonPage() {
  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto max-w-5xl px-5 pb-20 pt-32 sm:px-6 sm:pt-40">
        <header className="max-w-3xl">
          <h1 className="text-display-64">{TITLE}</h1>
          <p className="mt-5 text-body-17 leading-relaxed text-ink-secondary">{INTRO}</p>
          <div className="mt-5 text-body-13 text-ink-muted">
            Last updated <time dateTime="2026-12-14">December 2026</time>
          </div>
        </header>

        <section aria-labelledby="comparison" className="mt-12 sm:mt-16">
          <h2 id="comparison" className="text-title-24 text-ink">Side-by-side comparison</h2>
          <p className="mt-2 text-body-13 text-ink-muted">
            Prices checked December 14, 2026.{" "}
            <Link href="/pricing" className={sourceLink}>Prominelle pricing</Link>
            {" · "}
            <a href={PROFOUND_PRICING} className={sourceLink}>Profound pricing for brands</a>
          </p>
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
            <table aria-labelledby="comparison" className="w-full table-fixed text-left text-[13px] leading-relaxed sm:text-body-15">
              <thead className="bg-white/[0.04] text-ink">
                <tr>
                  <th scope="col" className="w-1/4 px-2.5 py-3 font-[550] sm:px-5">Feature</th>
                  <th scope="col" className="px-2.5 py-3 font-[550] sm:px-5">Prominelle</th>
                  <th scope="col" className="px-2.5 py-3 font-[550] sm:px-5">Profound</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, prominelle, profound]) => (
                  <tr key={label} className="border-t border-white/[0.07] align-top">
                    <th scope="row" className="px-2.5 py-3 font-[500] text-ink sm:px-5 sm:py-4">{label}</th>
                    <td className="px-2.5 py-3 text-ink-secondary sm:px-5 sm:py-4">{prominelle}</td>
                    <td className="px-2.5 py-3 text-ink-secondary sm:px-5 sm:py-4">{profound}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="profound-strengths" className="mt-12 max-w-3xl sm:mt-16">
          <h2 id="profound-strengths" className="text-title-24 text-ink">Where Profound is better</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-body-15 text-ink-secondary">
            <li><strong className="text-ink">Daily tracking across more engines.</strong> Profound can track ChatGPT, Gemini, Perplexity, and Google AI Mode, among others. That helps teams compare how the same buyer question performs across platforms.</li>
            <li><strong className="text-ink">Publishing workflows inside your CMS.</strong> For example, Profound Agents can create drafts, update existing entries, and publish to a connected Webflow site.</li>
            <li><strong className="text-ink">Enterprise reporting and access.</strong> Profound lists API access, configurable prompt tracking, and single sign-on on its Enterprise plan.</li>
          </ul>
          <p className="mt-4 text-body-13 text-ink-muted">
            <a href={PROFOUND_PRICING} className={sourceLink}>Enterprise features</a>
            {" · "}
            <a href={PROFOUND_INTEGRATIONS} className={sourceLink}>Profound integrations</a>
            {" · "}
            <a href="https://www.tryprofound.com/integrations/webflow" className={sourceLink}>Webflow connection</a>
          </p>
        </section>

        <Link href={CTA.primaryHref} className="btn-primary mt-10 inline-flex min-h-10 items-center rounded-[10px] px-4 text-body-13 font-[500]">
          Run a free Prominelle scan
        </Link>
      </main>
      <Footer />
    </>
  );
}
