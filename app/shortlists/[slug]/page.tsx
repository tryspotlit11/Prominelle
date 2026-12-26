import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/chrome/Footer";
import Navbar from "@/components/chrome/Navbar";
import { orgId } from "@/lib/org-schema";
import { CTA } from "@/lib/site-data";
import { siteOrigin } from "@/lib/site-url";
import { SHORTLISTS, getShortlist, type Shortlist } from "@/lib/shortlists";

const link = "underline decoration-white/25 underline-offset-4 hover:text-ink hover:decoration-white";

const longDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const monthYear = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/* ChatGPT's markdown keeps escapes ("1\.") and source chips; show it as
   plain text a person can read. */
const plain = (md: string) =>
  md
    .replace(/\\([\\`*_{}\[\]()#+\-.!|>~])/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^Create a new account to keep this chat\.?$/gim, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/* "December 15–16, 2026" when the answers span two days */
function collected(s: Shortlist): string {
  const days = s.runs.map((r) => r.at.slice(0, 10)).sort();
  const [a, b] = [days[0], days.at(-1)!];
  if (a === b) return longDate(a);
  const [ya, ma] = [a.slice(0, 4), a.slice(5, 7)];
  if (ya === b.slice(0, 4) && ma === b.slice(5, 7)) return longDate(a).replace(/ (\d+),/, ` $1–${Number(b.slice(8, 10))},`);
  return `${longDate(a)} to ${longDate(b)}`;
}

export function generateStaticParams() {
  return SHORTLISTS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = getShortlist(slug);
  if (!s) return {};
  const top = s.brands.slice(0, 3).map((b) => b.name).join(", ");
  return {
    title: `${s.topic}, according to ChatGPT (${monthYear(s.updated)} data)`,
    description: `We asked ChatGPT "${s.question}" ${s.runs.length} times. It named ${top} most often. See every brand it named, how often, and the pages it read.`,
    alternates: { canonical: `/shortlists/${s.slug}` },
  };
}

function summary(s: Shortlist): string {
  const n = s.runs.length;
  const always = s.brands.filter((b) => b.runs === n).map((b) => b.name);
  const once = s.brands.filter((b) => b.runs === 1).length;
  const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
  const parts: string[] = [];
  if (n === 1) return `In its answer, ChatGPT named ${s.brands.length} brands: ${list(s.brands.map((b) => b.name))}.`;
  if (always.length) parts.push(`ChatGPT named ${list(always)} in all ${n} answers.`);
  else parts.push(`No brand appeared in all ${n} answers. ${s.brands[0].name} came up most often (${s.brands[0].runs} of ${n}).`);
  parts.push(`It named ${s.brands.length} brands in total${once ? `, and ${once} of them appeared in only one answer` : ""}.`);
  return parts.join(" ");
}

export default async function ShortlistPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getShortlist(slug);
  if (!s) notFound();
  const n = s.runs.length;
  const base = siteOrigin();
  const others = SHORTLISTS.filter((o) => o.slug !== s.slug);
  const topDomains = s.domains.slice(0, 12);
  const reviewSites = s.domains.filter((d) => /g2\.com|capterra\.com|trustradius\.com|getapp\.com|softwareadvice\.com/.test(d.domain));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${s.topic}, according to ChatGPT`,
    description: summary(s),
    datePublished: s.runs.map((r) => r.at.slice(0, 10)).sort()[0],
    dateModified: s.updated,
    author: { "@id": orgId(base) },
    publisher: { "@id": orgId(base) },
    mainEntityOfPage: `${base}/shortlists/${s.slug}`,
  };

  return (
    <>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main id="main" className="mx-auto max-w-5xl px-5 pb-20 pt-32 sm:px-6 sm:pt-40">
        <nav className="text-body-13 text-ink-muted">
          <Link href="/shortlists" className="hover:text-ink">← ChatGPT Shortlists</Link>
        </nav>
        <header className="mt-6 max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#c5b281]">ChatGPT Shortlist · {s.category}</p>
          <h1 className="mt-3 text-display-64">{s.topic}, according to ChatGPT</h1>
          <p className="mt-5 text-body-17 leading-relaxed text-ink-secondary">
            We asked ChatGPT <strong className="text-ink">“{s.question}”</strong> {n} times in the real ChatGPT app. Here is every brand it
            named, how often, and the pages it read to answer.
          </p>
          <p className="mt-5 text-body-13 text-ink-muted">
            Answers collected <time dateTime={s.updated}>{collected(s)}</time> · United States · logged out · ChatGPT chose
            when to search the web. Prominelle (prominelle.com) makes an AI visibility tool. {s.note}
          </p>
        </header>

        <section aria-labelledby="short-answer" className="mt-10 max-w-3xl rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 sm:p-6">
          <h2 id="short-answer" className="text-title-20 text-ink">The short answer</h2>
          <p className="mt-2 text-body-15 leading-relaxed text-ink-secondary">{summary(s)}</p>
        </section>

        <section aria-labelledby="brands" className="mt-12 sm:mt-16">
          <h2 id="brands" className="text-title-24 text-ink">Brands ChatGPT named</h2>
          <p className="mt-2 max-w-3xl text-body-13 text-ink-muted">
            Counted per answer: a brand named twice in one answer counts once. We show how often, not a rank, because ChatGPT changes
            its list from one answer to the next.
          </p>
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
            <table aria-labelledby="brands" className="w-full text-left text-[13px] leading-relaxed sm:text-body-15">
              <thead className="bg-white/[0.04] text-ink">
                <tr>
                  <th scope="col" className="px-3 py-3 font-[550] sm:px-5">Brand</th>
                  <th scope="col" className="px-3 py-3 font-[550] sm:px-5">Named in</th>
                  <th scope="col" className="hidden px-3 py-3 font-[550] sm:table-cell sm:px-5">Share of answers</th>
                </tr>
              </thead>
              <tbody>
                {s.brands.map((b) => (
                  <tr key={b.name} className="border-t border-white/[0.07]">
                    <th scope="row" className="px-3 py-2.5 font-[500] text-ink sm:px-5">{b.name}</th>
                    <td className="px-3 py-2.5 text-ink-secondary sm:px-5">{b.runs} of {n} answers</td>
                    <td className="hidden px-3 py-2.5 sm:table-cell sm:px-5">
                      <span className="flex items-center gap-3">
                        <span className="h-1.5 w-28 overflow-hidden rounded-full bg-white/10">
                          <span className="block h-full rounded-full bg-white/70" style={{ width: `${Math.round((b.runs / n) * 100)}%` }} />
                        </span>
                        <span className="text-ink-secondary">{Math.round((b.runs / n) * 100)}%</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="sources" className="mt-12 max-w-3xl sm:mt-16">
          <h2 id="sources" className="text-title-24 text-ink">Pages ChatGPT read</h2>
          {topDomains.length ? (
            <>
              <p className="mt-2 text-body-15 text-ink-secondary">
                Third-party pages ChatGPT cited, not counting the brands’ own websites. These are the pages to get listed on: a brand missing from them is usually missing from the answer too.
              </p>
              <ul className="mt-4 space-y-3 text-body-15 text-ink-secondary">
                {topDomains.map((d) => (
                  <li key={d.domain}>
                    <strong className="text-ink">{d.domain}</strong>{" "}
                    <span className="text-ink-muted">· in {d.runs} of {n} answers</span>
                    <ul className="mt-1 space-y-1 pl-4 text-body-13">
                      {d.pages.slice(0, 3).map((p) => (
                        <li key={p.url}>
                          <a href={p.url} rel="nofollow noopener" className={link}>{p.title || p.url}</a>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-2 text-body-15 text-ink-secondary">ChatGPT answered from memory here and showed no sources.</p>
          )}
          {s.searches.length > 0 && (
            <>
              <h3 className="mt-8 text-title-20 text-ink">Searches ChatGPT ran</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-body-15 text-ink-secondary">
                {s.searches.slice(0, 10).map((q) => <li key={q}>{q}</li>)}
              </ul>
            </>
          )}
        </section>

        <section aria-labelledby="missing" className="mt-12 max-w-3xl sm:mt-16">
          <h2 id="missing" className="text-title-24 text-ink">Not on this list? What to do</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-body-15 text-ink-secondary">
            <li>
              <strong className="text-ink">Get onto the pages ChatGPT read.</strong> Start with the sites above that name your rivals and not
              you: ask to be added, with a short, factual pitch.
              {reviewSites.length > 0 && ` Review sites (${reviewSites.map((d) => d.domain).join(", ")}) were among the sources: claim your profile and keep it current.`}
            </li>
            <li>
              <strong className="text-ink">Say plainly what you are.</strong> Put one sentence on your homepage that answers the question: “[Your product] is {s.kind} for [who].” ChatGPT reuses plain sentences like that.
            </li>
            <li>
              <strong className="text-ink">Check your own brand.</strong> Ask the questions your buyers ask several times, and see who is
              named instead of you. <Link href="/blog/check-if-chatgpt-recommends-your-saas" className={link}>Here is how to do it by hand</Link>,
              or let Prominelle run it for you.
            </li>
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={CTA.primaryHref} className="btn-primary inline-flex min-h-10 items-center rounded-[10px] px-4 text-body-13 font-[500]">
              Check if ChatGPT names your brand
            </Link>
            <Link href="/tools/chatgpt-visibility-checker" className="inline-flex min-h-10 items-center rounded-[10px] border border-white/15 px-4 text-body-13 font-[500] text-ink hover:border-white/30">
              How the free check works
            </Link>
          </div>
        </section>

        {s.faq && (
          <section aria-labelledby="questions" className="mt-12 max-w-3xl sm:mt-16">
            <h2 id="questions" className="text-title-24 text-ink">Choosing one</h2>
            <p className="mt-2 text-body-13 text-ink-muted">Our view, not ChatGPT’s. Prominelle is our product.</p>
            <dl className="mt-5 space-y-5">
              {s.faq.map((f) => (
                <div key={f.q}>
                  <dt className="text-body-15 font-[550] text-ink">{f.q}</dt>
                  <dd className="mt-1.5 text-body-15 leading-relaxed text-ink-secondary">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section aria-labelledby="answers" className="mt-12 max-w-3xl sm:mt-16">
          <h2 id="answers" className="text-title-24 text-ink">The {n} answers</h2>
          <p className="mt-2 text-body-13 text-ink-muted">Shown as ChatGPT wrote them, with formatting removed.</p>
          <div className="mt-4 space-y-3">
            {s.runs.map((r, i) => (
              <details key={r.run} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                <summary className="cursor-pointer text-body-15 text-ink">
                  Answer {i + 1} · {longDate(r.at)} · named {r.named.length} brands
                </summary>
                <p className="mt-3 text-body-13 text-ink-muted">Named, in order: {r.named.join(", ")}</p>
                <div className="mt-3 whitespace-pre-wrap text-body-13 leading-relaxed text-ink-secondary">{plain(r.answer)}</div>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="method" className="mt-12 max-w-3xl sm:mt-16">
          <h2 id="method" className="text-title-24 text-ink">How we collected this</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-body-15 text-ink-secondary">
            <li>The same question, asked {n} times, each in a new chat in the real ChatGPT app, through the collector Prominelle scans use.</li>
            <li>United States, logged out, no custom instructions. ChatGPT decided on its own whether to search the web.</li>
            <li>A person read every answer and listed the products it offered as options for this question. Tools named only as an integration, a source or for a different job were not counted.</li>
            <li>{n} answers is a small sample. Logged-in users, other countries and other wordings can get different lists.</li>
            <li>We plan to ask again each month and show what changed.</li>
          </ul>
          <p className="mt-4 text-body-13 text-ink-muted">
            More: <Link href="/method" className={link}>Prominelle’s method</Link> · <Link href="/research" className={link}>our own baseline</Link>
          </p>
        </section>

        <section aria-labelledby="more" className="mt-12 sm:mt-16">
          <h2 id="more" className="text-title-24 text-ink">More ChatGPT Shortlists</h2>
          <ul className="mt-4 grid gap-2 text-body-15 sm:grid-cols-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/shortlists/${o.slug}`} className={link}>{o.topic}</Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
