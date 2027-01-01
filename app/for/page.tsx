import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Reveal from "@/components/motion/Reveal";
import Section, { SectionHeader } from "@/components/site/Section";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";
import { FaqBlock, HeroActions } from "@/components/site/pages/product/ProductTemplate";
import { AudienceCards } from "@/components/site/pages/for/AudienceParts";
import { ENTITY_LINE } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Who Prominelle Is For: SaaS, Online Businesses and Brands",
  description: "Prominelle is an AI visibility tool made for SaaS, online businesses and online brands, and the founders, marketers and marketing teams who grow them.",
  alternates: { canonical: "/for" },
};

/* What "made for one brand" changes in the product. Each line is a real
   choice we made, not a comparison with a named rival. */
const CHOICES: { title: string; text: string }[] = [
  { title: "A list, not a wall of charts", text: "You open Prominelle and see the next fix. The charts are there when you want them." },
  { title: "Drafts, not only advice", text: "Pages, emails and corrections start written. You check them and make them yours." },
  { title: "Proof for each fix", text: "The same questions are asked again, so you see what changed and what didn't." },
  { title: "No client dashboards", text: "We left out agency workspaces and white-label reports. That keeps it simple for one company." },
];

export default function ForPage() {
  return (
    <PageShell
      eyebrow="who it's for"
      title="Made for people growing their own brand online."
      subtitle={ENTITY_LINE}
      actions={<HeroActions />}
      closingId="domain-for"
      wide
    >
      <BreadcrumbSchema trail={[{ label: "Who it's for", href: "/for" }]} />
      <Section index="01" label="By business" flush>
        <SectionHeader title="What do you sell?" sub="Pick the closest one. Each page shows the questions your buyers ask AI." className="mb-12" />
        <AudienceCards group="business" />
      </Section>
      <Section index="02" label="By role">
        <SectionHeader title="What is your job?" sub="Same product, different first question." className="mb-12" />
        <AudienceCards group="role" />
      </Section>
      <Section index="03" label="What that changes">
        <SectionHeader title="Built for one company, on purpose." aside="Many tools in this category are shaped around agencies and large enterprises. We made other choices." />
        <Reveal className="mt-14">
          <ul className="grid gap-px overflow-hidden rounded-[20px] border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2">
            {CHOICES.map((c) => (
              <li key={c.title} className="bg-bg p-6 sm:p-8">
                <h3 className="text-title-20 text-ink">{c.title}</h3>
                <p className="mt-2 max-w-[44ch] text-body-15 text-ink-secondary">{c.text}</p>
              </li>
            ))}
          </ul>
        </Reveal>
        <p className="mt-8 text-body-15 text-ink-secondary">
          Need something we don&apos;t do? Our{" "}
          <Link href="/compare" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">comparison pages</Link> say where other tools are the better pick.
        </p>
      </Section>
      <Section index="04" label="FAQ">
        <FaqBlock
          items={[
            { q: "Who is Prominelle made for?", a: "SaaS companies, online businesses and online brands. The people who use it are founders, entrepreneurs, marketers, marketing teams and SEO teams who look after their own brand." },
            { q: "Who is it not for?", a: "Agencies with many client accounts, large enterprises that need single sign-on and many seats, and local businesses that serve one town." },
            { q: "Is there a different product or price for each group?", a: "No. Everyone gets the same product and the same two plans. The questions we track are written for your website, so they fit what you sell." },
          ]}
        />
      </Section>
    </PageShell>
  );
}
