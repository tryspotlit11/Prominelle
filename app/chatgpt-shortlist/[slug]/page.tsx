import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/page/PageShell";
import Section from "@/components/site/Section";
import Favicon from "@/components/home/Favicon";
import { FaqBlock } from "@/components/site/pages/existing/kit";
import { SHORTLIST, shortlistBySlug, formatDate, isStale, type ShortlistPage } from "@/lib/shortlist";
import { orgId } from "@/lib/org-schema";
import { siteOrigin } from "@/lib/site-url";

export const dynamicParams = false;

export function generateStaticParams() {
  return SHORTLIST.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = shortlistBySlug(slug);
  if (!p) return {};
  const top = p.brands.slice(0, 3).map((b) => b.name).join(", ");
  return {
    title: `Best ${p.topic}: what ChatGPT recommends (${monthYear(p.collectedAt)}) — Spotlit`,
    description: `We asked ChatGPT “${p.question}” ${p.answers} times. ${top} came up most. See every brand named, how often, and the pages ChatGPT cited.`,
    alternates: { canonical: `/chatgpt-shortlist/${p.slug}` },
  };
}

function monthYear(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

/* The answer, in one paragraph, before anything else: AI answers and
   Google snippets quote the top of a page (SEO v3). */
function Summary({ p }: { p: ShortlistPage }) {
  const always = p.brands.filter((b) => b.named === p.answers);
  const lead = p.brands.slice(0, 5);
  return (
    <p className="text-body-17 text-ink-secondary">
      We asked ChatGPT <span className="text-ink">&ldquo;{p.question}&rdquo;</span> {p.answers} times on{" "}
      {formatDate(p.collectedAt)} ({p.country}, logged out).{" "}
      {always.length > 0 ? (
        <>
          <span className="text-ink">{listNames(always.map((b) => b.name))}</span>{" "}
          {always.length === 1 ? "was" : "were"} named in every answer.{" "}
        </>
      ) : (
        <>No brand was named in every answer. </>
      )}
      {always.length < lead.length && (
        <>The most named overall: {listNames(lead.map((b) => `${b.name} (${b.named} of ${p.answers})`))}. </>
      )}
      {p.brands.length > always.length ? (
        <>
          ChatGPT named {p.brands.length} different brands across the {p.answers} answers, so the list changes from one
          ask to the next.
        </>
      ) : (
        <>The same {p.brands.length} brands came up every time, so this shortlist is stable for now.</>
      )}
    </p>
  );
}

function listNames(names: string[]) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export default async function ShortlistQuestionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = shortlistBySlug(slug);
  if (!p) notFound();

  const base = siteOrigin();
  const stale = isStale(p.collectedAt);
  const others = SHORTLIST.filter((o) => o.slug !== p.slug).slice(0, 6);
  const thirdParty = p.sources.filter((s) => !s.own);
  const ownCount = new Set(p.sources.filter((s) => s.own).map((s) => s.domain.split(".").slice(-2).join("."))).size;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `Best ${p.topic}: what ChatGPT recommends`,
    datePublished: p.collectedAt,
    dateModified: p.collectedAt,
    url: `${base}/chatgpt-shortlist/${p.slug}`,
    author: { "@type": "Organization", "@id": orgId(base), name: "Spotlit" },
    publisher: { "@type": "Organization", "@id": orgId(base), name: "Spotlit" },
  };

  return (
    <PageShell
      eyebrow="ChatGPT Shortlist"
      title={`Best ${p.topic}, according to ChatGPT`}
      subtitle={p.intro}
      planet={false}
      closingTitle={<>Is your product on this list?</>}
      closingSub="Run the same kind of check on your own buyer questions: who ChatGPT names instead of you, and which pages it reads. Free, no card."
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="window p-6 sm:p-8">
        <Summary p={p} />
        <p className="mt-4 text-body-13 text-ink-muted">
          Data collected {formatDate(p.collectedAt)} · {p.answers} of {p.asked} answers came back · ChatGPT searched the
          web in {p.searched} of {p.answers}
          {stale && " · This data is more than 45 days old and is due a refresh"}
        </p>
      </div>

      <Section index="01" label="Brands ChatGPT named" note={`${p.answers} answers`} flush className="!px-0">
        <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
          <table className="w-full min-w-[440px] text-left text-body-15">
            <thead className="bg-white/[0.03] text-body-13 text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-[500]">Brand</th>
                <th className="px-4 py-3 font-[500]">Named in</th>
                <th className="px-4 py-3 font-[500]">Average spot when named</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {p.brands.map((b) => (
                <tr key={b.name}>
                  <td className="px-4 py-3 text-ink">{b.name}</td>
                  <td className="numeric px-4 py-3 text-ink-secondary">
                    {b.named} of {p.answers}
                  </td>
                  <td className="numeric px-4 py-3 text-ink-secondary">#{b.avgPosition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-body-13 text-ink-muted">
          &ldquo;Named in&rdquo; counts answers, not mentions. We report how often a brand is named rather than a single
          rank, because the same question asked again can give a different list.
        </p>
      </Section>

      {thirdParty.length > 0 && (
        <Section index="02" label="Third-party pages ChatGPT cited" note="where its answer came from" className="!px-0">
          <ul className="grid gap-2 sm:grid-cols-2">
            {thirdParty.map((s) => (
              <li key={s.domain} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
                <Favicon domain={s.domain} size={18} className="rounded" />
                <span className="min-w-0 flex-1 truncate text-body-15 text-ink">{s.domain}</span>
                <span className="numeric shrink-0 text-body-13 text-ink-muted">
                  {s.cited} of {p.answers}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-body-15 text-ink-secondary">
            If you sell in this category, these are the pages to be on. ChatGPT leans on reviews and &ldquo;best of&rdquo;
            lists like these, so a mention on one of them can do more than a new page on your own site.
            {ownCount > 0 && (
              <>
                {" "}
                It also linked the official sites of {ownCount} brand{ownCount === 1 ? "" : "s"} on the list.
              </>
            )}
          </p>
        </Section>
      )}

      {p.searches.length > 0 && (
        <Section index={thirdParty.length > 0 ? "03" : "02"} label="What ChatGPT searched for" className="!px-0">
          <ul className="flex flex-wrap gap-2">
            {p.searches.map((q) => (
              <li key={q} className="rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 font-mono text-[13px] text-ink-secondary">
                {q}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-body-15 text-ink-secondary">
            Before answering, ChatGPT ran these web searches. Pages that rank for them are the ones it reads.
          </p>
        </Section>
      )}

      <Section label="How we measured" className="!px-0">
        <FaqBlock
          id="shortlist-method"
          title="Method and limits"
          items={[
            {
              q: "Where does this data come from?",
              a: `From the real ChatGPT app, not an API model. Each answer was collected through Bright Data's ChatGPT scraper, logged out, from the ${p.country}, with ChatGPT free to decide whether to search the web. We asked the exact question shown, ${p.asked} times, on ${formatDate(p.collectedAt)}.`,
            },
            {
              q: "Why “named in 3 of 3” and not a ranking?",
              a: "AI answers change every time. A 2026 study by SparkToro found ChatGPT gives the same list of brands less than 1% of the time. How often a brand is named is the stable number; a single position is not.",
            },
            {
              q: "What are the limits?",
              a: "A few answers on one day from one country. A logged-in user with history, another country or another wording can see other brands. Treat this as a snapshot, not a market ranking. We refresh each page with new answers every month.",
            },
            {
              q: "Is Spotlit paid to include anyone?",
              a: "No. The list is what ChatGPT said. Spotlit sells a tool that runs this kind of check for your own questions; it has no deal with any brand on this page.",
            },
          ]}
        />
      </Section>

      {others.length > 0 && (
        <Section label="More ChatGPT shortlists" className="!px-0">
          <ul className="grid gap-2 sm:grid-cols-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/chatgpt-shortlist/${o.slug}`}
                  className="block rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-body-15 text-ink-secondary transition-colors hover:border-white/[0.16] hover:text-ink"
                >
                  Best {o.topic}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-body-15">
            <Link href="/chatgpt-shortlist" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-white">
              All ChatGPT shortlists
            </Link>
          </p>
        </Section>
      )}
    </PageShell>
  );
}
