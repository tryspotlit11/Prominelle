import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cards, Dots, H2, P, Words } from "@/components/free-tools/Guide";
import Results from "@/components/free-tools/Results";
import ToolRun from "@/components/free-tools/ToolRun";
import Widget from "@/components/free-tools/Widget";
import Reveal from "@/components/motion/Reveal";
import PageShell from "@/components/page/PageShell";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import Section from "@/components/site/Section";
import { Arrow, FaqBlock, TextLink } from "@/components/site/pages/existing/kit";
import { GUIDES } from "@/lib/guides";
import { siteOrigin } from "@/lib/site-url";
import { FREE_TOOLS, categoryOf, findTool, toolCard } from "@/lib/free-tools/catalog";
import EXAMPLES from "@/lib/free-tools/data/examples.json";
import { GUIDE } from "@/lib/free-tools/guides";
import { HEAVY } from "@/lib/free-tools/run";
import type { Category, ToolResult } from "@/lib/free-tools/types";

/* One page for each tool in lib/free-tools/data. The tool comes first, the
   way people expect from a search; the reading comes under it: what it is,
   a real saved result, what the words mean, when to use it, how to improve.
   All of it is in the HTML, so Google and AI apps can read and quote it. */

const UPDATED = "2027-01-02";
type Saved = { date: string; result: ToolResult };

export const dynamicParams = false;
export const generateStaticParams = () => FREE_TOOLS.map((t) => ({ slug: t.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = findTool((await params).slug);
  if (!t) return {};
  return {
    title: { absolute: t.title },
    description: t.description,
    alternates: { canonical: `/tools/${t.slug}` },
    openGraph: { title: t.title, description: t.description, url: `/tools/${t.slug}` },
  };
}

const NEXT: Record<Category, [title: string, sub: string]> = {
  "ai-visibility": ["Ready for AI. But does it name you?", "The scan asks ChatGPT your buyers' questions and shows who it names, with every page it used."],
  seo: ["Your page is ready. Does AI name you?", "More buyers now ask ChatGPT first. See if it names you, and which pages it trusts."],
  keywords: ["Now see what ChatGPT answers.", "Keywords show what people search. The scan shows who AI names when they ask."],
  content: ["Good text. Does AI quote it?", "See if ChatGPT names you for your buyers' questions, and which pages it used instead."],
  domain: ["You know the site. Does AI know yours?", "See if ChatGPT names you for your buyers' questions, and which pages it trusts."],
  writing: ["Written. Now see if AI finds you.", "The scan asks ChatGPT your buyers' questions and shows which brands it names."],
};

const longDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const KEEP = /^(Google|YouTube|Amazon|Bing|AI|CMS|DNS|IP|WHOIS|SEO|SERP|TF|XML)/;
const midName = (n: string) => (KEEP.test(n) || !/^[A-Z][a-z]/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1));

export default async function Page({ params }: Props) {
  const t = findTool((await params).slug);
  if (!t) notFound();
  const g = GUIDE[t.slug];
  const cat = categoryOf(t.category);
  const [nextTitle, nextSub] = NEXT[t.category];
  const related = t.related.flatMap((s) => toolCard(s) ?? []);
  const saved = (EXAMPLES as unknown as Record<string, Saved>)[t.slug];
  const posts = (g.blog ?? []).flatMap((s) => GUIDES.find((p) => p.slug === s) ?? []);
  const toc: [id: string, label: string][] = [
    ["what", "What it is"],
    ["how", "How to use it"],
    ...(saved ? [["example", "Example"] as [string, string]] : []),
    ...(g.read ? [["results", "Results explained"] as [string, string]] : []),
    ["when", "When to use it"],
    ["improve", "Tips"],
    ["questions", "Questions"],
  ];
  const origin = siteOrigin();
  const app = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t.name,
    url: `${origin}/tools/${t.slug}`,
    description: t.description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    dateModified: UPDATED,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: "Prominelle", url: origin },
  };

  return (
    <PageShell
      eyebrow="Free tool"
      crumbs={<Breadcrumbs className="[&_ol]:justify-center" trail={[{ label: "Free tools", href: "/tools" }, { label: t.name, href: `/tools/${t.slug}` }]} />}
      title={t.name.charAt(0).toUpperCase() + t.name.slice(1)}
      subtitle={t.lede}
      planet={false}
      visual={t.mode === "widget" ? <Widget slug={t.slug} /> : <ToolRun slug={t.slug} fields={t.fields ?? []} cta={t.cta ?? "Run"} ai={t.mode === "ai"} slow={HEAVY.has(t.slug)} tries={g.tries} />}
      closingTitle={nextTitle}
      closingSub={nextSub}
      closingId={`domain-${t.slug}`}
      wide
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(app).replace(/</g, "\\u003c") }} />

      <Section index="01" label="The basics">
        <nav aria-label="On this page" className="mb-14 flex flex-wrap gap-2">
          {toc.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center rounded-full border border-white/[0.1] bg-white/[0.02] px-4 text-body-15 text-ink-secondary transition-colors hover:border-white/25 hover:text-ink">{label}</a>
          ))}
        </nav>
        <div className="max-w-3xl">
          <H2 id="what">{g.what.h}</H2>
          {g.what.p.map((p) => <P key={p}>{p}</P>)}
          <p className="mt-5 text-body-13 text-ink-muted">Written and tested by Prominelle. Updated <time dateTime={UPDATED}>{longDate(UPDATED)}</time>.</p>
        </div>
        <div className="mt-20">
          <H2 id="how">How to use the {midName(t.name)}</H2>
          <Cards items={t.steps} numbered />
        </div>
      </Section>

      {(saved || g.read) && (
        <Section index="02" label="The result">
          {saved && (
            <>
              <H2 id="example">A real example</H2>
              <p className="mt-4 max-w-3xl text-body-17 leading-relaxed text-ink-secondary">
                We ran this tool on <time dateTime={saved.date}>{longDate(saved.date)}</time>. You see what we typed, and a part of what came out.
              </p>
              <dl className="mt-6 grid gap-3">
                {(t.fields ?? []).filter((f) => g.tries?.[0]?.values[f.name]).map((f) => (
                  <div key={f.name} className="rounded-[14px] border border-white/[0.08] bg-black/20 px-5 py-4">
                    <dt className="text-body-13 text-ink-muted">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line text-body-15 text-ink [overflow-wrap:anywhere]">{g.tries![0].values[f.name]}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8">
                <Results result={saved.result} example />
              </div>
            </>
          )}
          {g.read && (
            <div className={saved ? "mt-20" : ""}>
              <H2 id="results">What the results mean</H2>
              <Words rows={g.read} />
            </div>
          )}
        </Section>
      )}

      <Section index={saved || g.read ? "03" : "02"} label="Good to know">
        <H2 id="when">When to use it</H2>
        <Cards items={g.uses} />
        <div className="mx-auto mt-20 max-w-3xl">
          {t.sections.map((s) => (
            <section key={s.h} className="mb-14">
              <h2 className="text-title-24 text-ink">{s.h}</h2>
              {s.p.map((p) => <P key={p}>{p}</P>)}
              {s.list && <Dots items={s.list} />}
            </section>
          ))}
        </div>
        <div className="mt-6">
          <H2 id="improve">{g.improve.h}</H2>
          <Cards items={g.improve.items} numbered />
        </div>
        <div className="mt-16 grid gap-4 lg:grid-cols-2">
          <section className="rounded-[20px] border border-white/[0.08] bg-white/[0.02] p-6 sm:p-7">
            <h2 className="text-title-24 text-ink">Mistakes to avoid</h2>
            <Dots items={g.mistakes} />
          </section>
          <section className="rounded-[20px] border border-white/[0.08] bg-white/[0.02] p-6 sm:p-7">
            <h2 className="text-title-24 text-ink">What this tool can&apos;t do</h2>
            <P>{t.limits}</P>
            {t.mode === "ai" && <P>What you enter is sent to an AI service, normally Google&apos;s Gemini, to write the answer. We don&apos;t save it, but don&apos;t paste secrets.</P>}
          </section>
        </div>
      </Section>

      <Section index={saved || g.read ? "04" : "03"} label="Questions">
        <div id="questions" className="scroll-mt-28">
          <FaqBlock id={`${t.slug}-faq`} title="Questions people ask" items={[...t.faq, ...g.faq].map(([q, a]) => ({ q, a }))} schema />
        </div>
      </Section>

      <Section index={saved || g.read ? "05" : "04"} label="More free tools">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="head-fade text-title-32">Use next</h2>
          <TextLink href={`/tools#${cat.id}`}>All free tools</TextLink>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((r) => (
            <li key={r.slug}>
              <Link href={`/tools/${r.slug}`} className="group flex h-full flex-col rounded-[18px] border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-white/[0.15] hover:bg-white/[0.04]">
                <span className="text-body-17 font-[500] text-ink">{r.name}</span>
                <span className="mt-1.5 text-body-15 text-ink-secondary">{r.line}</span>
                <span className="mt-auto pt-4 text-ink-muted group-hover:text-accent"><Arrow /></span>
              </Link>
            </li>
          ))}
        </ul>
        {posts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-title-24 text-ink">Read more</h2>
            <ul className="mt-4 grid gap-1">
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="inline-flex min-h-11 items-center text-body-17 text-ink-secondary underline decoration-white/25 underline-offset-4 hover:text-ink hover:decoration-white">{p.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>
    </PageShell>
  );
}
