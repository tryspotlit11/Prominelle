import type { ReactNode } from "react";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Section, { SectionHeader } from "@/components/site/Section";
import { type FaqItem } from "@/components/marketing/Faq";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";
import { HandGuide, handFaq } from "@/components/free-tools/Guide";
import { HAND_GUIDES } from "@/lib/free-tools/guides/hand";
import OtherTools from "@/components/resources/OtherTools";
import type { FreeToolId } from "@/components/resources/tools";
import { FaqBlock } from "@/components/site/pages/existing/kit";
import { siteOrigin } from "@/lib/site-url";

/* The page around a calculator or finder: the tool first, then how it counts
   and what it leaves out, questions, related reading and the other tools. */
export default function CalcPage({
  tool, path, title, lede, description, checked, heading = "How we count", method, limits, sources, faq, reading, closing, children,
}: {
  tool: FreeToolId;
  path: string;
  title: string;
  lede: string;
  description: string;
  /** e.g. "Prices read December 31, 2026" */
  checked: string;
  heading?: string;
  method: [string, string][];
  limits: string[];
  sources?: [string, string][];
  faq: FaqItem[];
  reading: [string, string][];
  closing: { title: string; sub: string };
  children: ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: title,
    description,
    url: `${siteOrigin()}${path}`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  const slug = path.split("/").pop()!;
  return (
    <PageShell
      eyebrow="Free tool"
      title={title}
      subtitle={lede}
      actions={<p className="text-body-13 text-ink-muted">{checked}. No account needed.</p>}
      visual={<div className="rounded-[20px] bg-bg">{children}</div>}
      closingTitle={closing.title}
      closingSub={closing.sub}
      closingId={`domain-${tool}`}
      wide
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BreadcrumbSchema trail={[{ label: "Free tools", href: "/tools" }, { label: title, href: path }]} />
      <Section index="01" label="How it works">
        <SectionHeader title={heading} />
        <dl className="mt-10 max-w-3xl">
          {method.map(([k, v]) => (
            <div key={k} className="grid gap-1 border-t border-white/[0.07] py-4 sm:grid-cols-[30%_1fr] sm:gap-6">
              <dt className="text-body-15 font-[500] text-ink">{k}</dt>
              <dd className="text-body-15 text-ink-secondary">{v}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-12 text-title-24 text-ink">What it leaves out</h3>
        <ul className="mt-4 max-w-[68ch] list-disc space-y-2 pl-5 text-body-15 text-ink-secondary">
          {limits.map((l) => <li key={l}>{l}</li>)}
        </ul>
        {sources && (
          <p className="mt-8 max-w-[80ch] text-body-13 leading-7 text-ink-muted">
            Price pages:{" "}
            {sources.map(([name, url], i) => (
              <span key={name}>
                {i > 0 && ", "}
                <a href={url} rel="nofollow noopener" target="_blank" className="underline decoration-white/25 underline-offset-4 hover:text-ink">{name}</a>
              </span>
            ))}
            . Found an old price? <Link href="/contact" className="underline decoration-white/25 underline-offset-4 hover:text-ink">Tell us</Link>.
          </p>
        )}
      </Section>
      {HAND_GUIDES[slug] && (
        <Section index="02" label="Good to know">
          <HandGuide slug={slug} />
        </Section>
      )}
      <Section index={HAND_GUIDES[slug] ? "03" : "02"} label="Questions">
        <FaqBlock id={`${tool}-faq`} title="Common questions" items={[...faq, ...handFaq(slug)]} schema />
      </Section>
      <Section index={HAND_GUIDES[slug] ? "04" : "03"} label="Read next">
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {reading.map(([label, href]) => (
            <li key={href} className="border-b border-white/[0.07]">
              <Link href={href} className="group flex min-h-14 items-center justify-between gap-4 text-body-15 text-ink-secondary hover:text-ink">
                {label}
                <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-20"><OtherTools current={tool} /></div>
      </Section>
    </PageShell>
  );
}
