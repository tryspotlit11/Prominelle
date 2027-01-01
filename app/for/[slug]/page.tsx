import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell from "@/components/page/PageShell";
import Section, { SectionHeader } from "@/components/site/Section";
import { BreadcrumbSchema } from "@/components/site/Breadcrumbs";
import { FaqBlock, FeatureRows, HeroActions } from "@/components/site/pages/product/ProductTemplate";
import { AudienceCards, FitLists, QuestionCards, ReadNext, WeekSteps } from "@/components/site/pages/for/AudienceParts";
import Shot, { ShotCard, ShotNote } from "@/components/site/Shot";
import { AUDIENCES, getAudience } from "@/lib/audiences";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => AUDIENCES.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getAudience((await params).slug);
  if (!a) return {};
  const url = `/for/${a.slug}`;
  return {
    title: a.seo.title,
    description: a.seo.description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "Prominelle", title: a.seo.title, description: a.seo.description, url },
    twitter: { card: "summary_large_image", title: a.seo.title, description: a.seo.description },
  };
}

/* One page per audience. Words: lib/audiences.ts. */
export default async function AudiencePage({ params }: Props) {
  const a = getAudience((await params).slug);
  if (!a) notFound();

  return (
    <PageShell
      eyebrow={`for ${a.name}`}
      title={a.h1}
      subtitle={a.subtitle}
      actions={<HeroActions />}
      visual={<><Shot name={a.hero} priority fade /><ShotNote className="mt-2 text-center" /></>}
      closingTitle={a.closing}
      closingId={`domain-for-${a.slug}`}
      wide
    >
      <BreadcrumbSchema trail={[{ label: "Who it's for", href: "/for" }, { label: a.name, href: `/for/${a.slug}` }]} />
      <Section index="01" label={a.group === "business" ? "What buyers ask" : "What you need to know"} flush>
        <QuestionCards data={a.questions} />
      </Section>
      <Section index="02" label="What you get">
        <SectionHeader title={a.rowsTitle} className="mb-16 sm:mb-24" />
        <FeatureRows rows={a.rows.map((r) => ({ ...r, visual: <ShotCard name={r.visual} /> }))} />
      </Section>
      <Section index="03" label="How you use it">
        <WeekSteps data={a.week} />
      </Section>
      <Section index="04" label="Fit">
        <FitLists name={a.name} data={a.fit} />
      </Section>
      <Section index="05" label="FAQ">
        <FaqBlock items={a.faq} />
      </Section>
      <Section index="06" label="Read next">
        <ReadNext items={a.read} />
        <h2 className="mb-6 mt-20 text-title-24 text-ink">Also made for</h2>
        <AudienceCards not={a.slug} />
      </Section>
    </PageShell>
  );
}
