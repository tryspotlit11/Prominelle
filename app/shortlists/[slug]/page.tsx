import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/chrome/Footer";
import Navbar from "@/components/chrome/Navbar";
import PaymentFees from "@/components/calc/PaymentFees";
import Faq from "@/components/marketing/Faq";
import { AnswerDots, Block, Chevron, ToolLogo } from "@/components/shortlists/parts";
import ClosingBand from "@/components/site/ClosingBand";
import { orgId } from "@/lib/org-schema";
import { SHORTLISTS, getShortlist, longDate, vsId, type Shortlist } from "@/lib/shortlists";
import { siteOrigin } from "@/lib/site-url";

const link = "underline decoration-white/25 underline-offset-4 hover:text-ink hover:decoration-white";

/* ChatGPT's markdown keeps escapes ("1\.") and source chips; show it as
   plain text a person can read. */
const plain = (md: string) =>
  md
    .replace(/\\([\\`*_{}\[\]()#+\-.!|>~])/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^(Create a new account|Log in or sign up) to keep this chat\.?$/gim, "")
    .replace(/^\s*(=+|-{3,}|(\*\s*){3}|\|[\s|:-]+\|)\s*$/gm, "") // rules, heading underlines, table separators
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^(\s*)\*\s+/gm, "$1• ")
    .replace(/^\|\s*(.+?)\s*\|$/gm, (_, row: string) => row.replace(/\s*\|\s*/g, " · "))
    .replace(/\n\s*\n(\s*\n)+/g, "\n\n")
    .trim();

const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
/* "You want" → "you want", but "B2B" and "AI" stay as they are */
const lower = (t: string) => (/^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);
/* The year is shown only when the page was checked in the year we build it,
   so a title never claims a new year, or shows an old one. */
const year = (s: Shortlist) => (s.modified.startsWith(String(new Date().getFullYear())) ? ` (${s.modified.slice(0, 4)})` : "");
/* The longest ending that still fits in a Google result (60 characters). */
const titleOf = (s: Shortlist) => {
  const start = `${s.guide.h1}${year(s)}`;
  const ends = s.from ? [": Prices & Picks", ": Prices", ""] : [": ChatGPT's Picks", ""];
  return start + (ends.find((e) => (start + e).length <= 60) ?? "");
};
const priceLine = (s: Shortlist) => s.from && `${list(s.from.prices.map((p) => `${p.name}: ${p.price}`))}.`;

/* the fee calculator helps on the two pages about taking payments */
const FEE_PAGES = new Set(["best-subscription-billing-software-for-saas", "best-merchant-of-record-for-saas"]);

/* Answer by answer, oldest first: who came first, who joined, who dropped out. */
function changesBetween(s: Shortlist) {
  const runs = [...s.runs].sort((a, b) => a.at.localeCompare(b.at));
  return {
    firsts: new Set(runs.map((r) => r.named[0])).size,
    rows: runs.map((r, i) => {
      const before = i ? runs[i - 1].named : r.named;
      return {
        run: r.run,
        at: r.at,
        first: r.named[0],
        total: r.named.length,
        added: r.named.filter((x) => !before.includes(x)),
        gone: before.filter((x) => !r.named.includes(x)),
      };
    }),
  };
}

export function generateStaticParams() {
  return SHORTLISTS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = getShortlist(slug);
  if (!s) return {};
  const title = s.guide.seo?.title ?? titleOf(s);
  const description = s.guide.seo?.description ?? `ChatGPT names ${list(s.brands.slice(0, 3).map((b) => b.name))} most often. See all ${s.brands.length} tools, ${s.from ? "what they cost" : "side-by-side comparisons"} and who each one suits.`;
  const path = `/shortlists/${s.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "article", siteName: "Prominelle", title, description, url: path },
    twitter: { card: "summary_large_image", title, description },
  };
}

/* The direct answer, in plain sentences a reader or an AI answer can lift. */
function summary(s: Shortlist): string {
  const n = s.runs.length;
  const always = s.brands.filter((b) => b.runs === n).map((b) => b.name);
  const first = always.length
    ? `ChatGPT recommended ${list(always)} in all ${n} answers.`
    : `No tool was in all ${n} answers. ChatGPT named ${s.brands[0].name} most often (${s.brands[0].runs} of ${n}).`;
  const picks = s.guide.picks.slice(0, 3).map((p) => `${p.brand} (${lower(p.need)})`);
  return `${first} Its pick changes with your situation: ${list(picks)}.`;
}

export default async function ShortlistPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getShortlist(slug);
  if (!s) notFound();
  const n = s.runs.length;
  const g = s.guide;
  const url = `${siteOrigin()}/shortlists/${s.slug}`;
  const org = { "@id": orgId(siteOrigin()) };
  const domain = (name: string) => g.tools[name][0];
  const topDomains = s.domains.slice(0, 8);
  const changes = changesBetween(s);
  /* same group first, then the rest */
  /* lists already under Read next are not repeated */
  const others = SHORTLISTS.filter((o) => o.slug !== s.slug && !s.next.some(([href]) => href === `/shortlists/${o.slug}`))
    .sort((a, b) => Number(b.guide.group === g.group) - Number(a.guide.group === g.group))
    .slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: `${g.h1}, according to ChatGPT`,
        description: summary(s),
        datePublished: s.runs.map((r) => r.at.slice(0, 10)).sort()[0],
        dateModified: s.modified,
        author: org,
        publisher: org,
        mainEntityOfPage: url,
      },
      {
        "@type": "ItemList",
        name: g.h1,
        itemListOrder: "https://schema.org/ItemListUnordered",
        numberOfItems: s.brands.length,
        itemListElement: s.brands.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.name })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteOrigin() },
          { "@type": "ListItem", position: 2, name: "ChatGPT Shortlists", item: `${siteOrigin()}/shortlists` },
          { "@type": "ListItem", position: 3, name: g.h1, item: url },
        ],
      },
    ],
  };

  const jumps = [
    ["fit", "Which one fits you"],
    ["tools", "All tools"],
    ...(g.facts ?? []).map((f) => [f.id, f.title]),
    ...(FEE_PAGES.has(s.slug) ? [["fee-calculator", "Fee calculator"]] : []),
    ["compare", "Compare"],
    ["changes", "What changed"],
    ["faq", "Questions"],
    ["answers", "Full answers"],
  ];

  return (
    <>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main id="main" className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px]"
          style={{ background: "radial-gradient(55% 60% at 30% 0%, rgb(214 227 255 / 0.07), transparent 72%)" }}
        />
        <div className="relative mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-6 sm:pt-36">
          <nav aria-label="Breadcrumb" className="text-body-13 text-ink-muted">
            <Link href="/shortlists" className="inline-flex min-h-8 items-center hover:text-ink">ChatGPT Shortlists</Link>
            <span aria-hidden className="mx-2">/</span>
            <span>{g.group}</span>
          </nav>

          <header className="mt-5 max-w-3xl">
            <h1 className="text-display-64">{g.h1}, according to ChatGPT</h1>
            <p className="mt-5 max-w-[58ch] text-body-17 text-ink-secondary">{g.lede}</p>
            <p className="mt-4 text-body-13 text-ink-muted">
              From {n} real ChatGPT answers{s.modified !== s.updated && <>, last asked <time dateTime={s.updated}>{longDate(s.updated)}</time></>}. Page updated{" "}
              <time dateTime={s.modified}>{longDate(s.modified)}</time>.
            </p>
          </header>

          {/* ── the answer ── */}
          <section aria-labelledby="short-answer" className="mt-10 overflow-hidden rounded-[24px] border border-white/[0.1] bg-surface shadow-hair">
            <div className="p-6 sm:p-8">
              <h2 id="short-answer" className="text-title-24 text-ink">{s.question}</h2>
              <p className="mt-3 max-w-[66ch] text-body-17 text-ink-secondary">{summary(s)}</p>
              {s.from && (
                <p className="mt-3 max-w-[66ch] text-body-15 text-ink-secondary">
                  <strong className="font-[500] text-ink">What they cost.</strong> {priceLine(s)}{" "}
                  <a href={`#${g.facts?.[0].id ?? "tools"}`} className={link}>See all prices</a>, checked by us on <time dateTime={s.from.checked}>{longDate(s.from.checked)}</time>.
                </p>
              )}
            </div>
            <ul className="grid gap-px border-t border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
              {s.brands.slice(0, 3).map((b) => (
                <li key={b.name} className="flex gap-4 bg-surface p-6 sm:flex-col sm:p-8">
                  <ToolLogo domain={b.domain} name={b.name} size={44} />
                  <div className="min-w-0">
                    <p className="text-title-20 text-ink">{b.name}</p>
                    <p className="mt-1.5 text-body-15 text-ink-secondary">{b.bestFor}</p>
                    <p className="mt-3"><AnswerDots runs={b.runs} of={n} /></p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">
            {jumps.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="inline-flex min-h-9 items-center rounded-full border border-white/[0.1] px-4 text-body-13 text-ink-secondary transition-colors hover:border-white/25 hover:text-ink"
              >
                {label}
              </a>
            ))}
          </nav>

          <Block id="fit" title="Which one fits you?" sub="Find your situation. This is the tool ChatGPT picked for it.">
            <ul className="grid gap-3 sm:grid-cols-2">
              {g.picks.map((p) => (
                <li key={p.need} className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-surface p-5">
                  <span className="text-body-15 text-ink-secondary">{p.need}</span>
                  <span className="flex items-center gap-2.5 text-right text-body-15 font-[500] text-ink">
                    {p.brand}
                    <ToolLogo domain={domain(p.brand)} name={p.brand} size={32} />
                  </span>
                </li>
              ))}
            </ul>
          </Block>

          <Block
            id="tools"
            title={`All ${s.brands.length} tools ChatGPT named`}
            sub="Each dot is one answer. A filled dot means the tool was in it. This is not a rank, because ChatGPT changes its order each time."
          >
            <table aria-labelledby="tools-title" className="w-full text-left">
              <thead className="text-body-13 text-ink-muted">
                <tr>
                  <th scope="col" className="pb-3 font-[500]">Tool</th>
                  <th scope="col" className="hidden pb-3 font-[500] sm:table-cell">Best for, says ChatGPT</th>
                  <th scope="col" className="whitespace-nowrap pb-3 text-right font-[500]">Named in</th>
                </tr>
              </thead>
              <tbody>
                {s.brands.map((b) => (
                  <tr key={b.name} className="border-t border-white/[0.07]">
                    <th scope="row" className="py-4 pr-4 font-[500] sm:w-[34%]">
                      <span className="flex items-center gap-3 text-body-15 text-ink">
                        <ToolLogo domain={b.domain} name={b.name} size={30} />
                        <span className="min-w-0">
                          {b.name}
                          <span className="mt-0.5 block text-body-13 font-[400] text-ink-muted sm:hidden">{b.bestFor}</span>
                        </span>
                      </span>
                    </th>
                    <td className="hidden py-4 pr-6 text-body-15 text-ink-secondary sm:table-cell">{b.bestFor || "It did not say"}</td>
                    <td className="py-4 text-right"><AnswerDots runs={b.runs} of={n} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Block>

          {g.facts?.map((f) => (
            <Block key={f.id} id={f.id} title={f.title} sub={f.text}>
              <dl>
                {f.rows.map((r) => (
                  <div key={r.label} className="grid gap-1 border-t border-white/[0.07] py-4 sm:grid-cols-[34%_1fr_auto] sm:gap-6">
                    <dt className="text-body-15 font-[500] text-ink">{r.label}</dt>
                    <dd className="text-body-15 text-ink-secondary">{r.value}</dd>
                    <dd className="text-body-13 text-ink-muted">
                      <a href={r.url} rel="nofollow noopener" target="_blank" aria-label={`Source for ${r.label}`} className={`inline-flex min-h-6 items-center ${link}`}>Source</a>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-body-13 text-ink-muted">Checked by Prominelle on the companies’ own pages, <time dateTime={f.checked}>{longDate(f.checked)}</time>. This part is not from ChatGPT.</p>
            </Block>
          ))}

          {FEE_PAGES.has(s.slug) && (
            <Block id="fee-calculator" title="What would it cost you?" sub="Type your own numbers. Fees are from each company’s own price page, for a US company selling subscriptions. This part is not from ChatGPT.">
              <PaymentFees />
              <p className="mt-5 text-body-15 text-ink-secondary">Not included: currency conversion, refunds, chargebacks, payout fees, custom prices and your own work on sales tax.</p>
            </Block>
          )}

          <Block id="compare" title="Side by side" sub="When ChatGPT’s answers point to one tool over the other.">
            <div className="grid gap-4">
              {g.vs.map((v) => (
                <article key={v.a + v.b} id={vsId(v.a, v.b)} className="scroll-mt-20 rounded-2xl border border-white/[0.08] bg-surface p-6 sm:p-8">
                  <h3 className="text-title-20 text-ink">{v.a} vs {v.b}</h3>
                  <div className="mt-5 grid gap-6 sm:grid-cols-2 sm:gap-10">
                    {([[v.a, v.forA], [v.b, v.forB]] as const).map(([name, why]) => (
                      <div key={name} className="flex gap-3.5">
                        <ToolLogo domain={domain(name)} name={name} size={32} />
                        <p className="text-body-15 text-ink-secondary">
                          <strong className="font-[500] text-ink">Choose {name} if</strong> {lower(why)}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </Block>

          <Block id="changes" title="What changed between answers" sub={`${changes.firsts === 1 ? `${changes.rows[0].first} was named first every time.` : `${changes.firsts} different tools were named first.`} The same question, asked in a new chat each time.`}>
            <ol>
              {changes.rows.map((r, i) => (
                <li key={r.at} className="grid gap-1 border-t border-white/[0.07] py-4 sm:grid-cols-[9.5rem_12rem_1fr] sm:gap-6">
                  <span className="text-body-15 text-ink-muted"><time dateTime={r.at}>{longDate(r.at)}</time></span>
                  <span className="flex items-center gap-2.5 text-body-15 font-[500] text-ink">
                    <ToolLogo domain={domain(r.first)} name={r.first} size={24} />
                    {r.first} <span className="font-[400] text-ink-muted">first</span>
                  </span>
                  <span className="text-body-15 text-ink-secondary">
                    {i === 0
                      ? `${r.total} tools named`
                      : [r.added.length && `New: ${r.added.join(", ")}`, r.gone.length && `Left out: ${r.gone.join(", ")}`].filter(Boolean).join(". ") || "The same tools as before"}
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-body-15 text-ink-secondary">
              See this for all categories in <Link href="/research/chatgpt-first-pick" className={link}>who ChatGPT names first</Link>.
            </p>
          </Block>

          <Block id="faq" title="Questions people ask">
            <div className="max-w-3xl"><Faq items={g.faq} schema /></div>
            {s.faq && (
              <div className="mt-10 max-w-3xl">
                <h3 className="text-title-20 text-ink">Choosing one</h3>
                <p className="mt-2 text-body-13 text-ink-muted">Our view, not ChatGPT’s.{s.note && " Prominelle is our product."}</p>
                <dl className="mt-5 space-y-5">
                  {s.faq.map((f) => (
                    <div key={f.q}>
                      <dt className="text-body-15 font-[550] text-ink">{f.q}</dt>
                      <dd className="mt-1.5 text-body-15 text-ink-secondary">{f.a}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </Block>

          <Block
            id="sources"
            title="Where ChatGPT looked"
            sub={topDomains.length ? "Pages from other websites that ChatGPT used, without the tools’ own sites." : "ChatGPT showed no outside pages for this question."}
          >
            {topDomains.length > 0 && (
              <ul className="grid gap-x-10 sm:grid-cols-2">
                {topDomains.map((d) => (
                  <li key={d.domain} className="border-b border-white/[0.07]">
                    <a href={d.pages[0].url} rel="nofollow noopener" target="_blank" className="group flex min-h-16 items-center gap-3 py-3">
                      <ToolLogo domain={d.domain} name={d.domain} size={26} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-body-15 text-ink">{d.domain}</span>
                        <span className="block truncate text-body-13 text-ink-muted group-hover:text-ink-secondary">{d.pages[0].title || d.pages[0].url}</span>
                      </span>
                      <span className="shrink-0"><AnswerDots runs={d.runs} of={n} /></span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-6 max-w-[62ch] text-body-15 text-ink-secondary">
              Do you make {s.kind} that is not on this list? These pages are a good place to ask for a mention. You can also{" "}
              <Link href="/blog/check-if-chatgpt-recommends-your-saas" className={link}>check if ChatGPT recommends you</Link>.
            </p>
          </Block>

          <Block id="answers" title={`Read all ${n} answers`} sub={`We asked “${s.question}” in a new chat each time. Nothing is edited, only the formatting is removed.`}>
            <div className="grid gap-3">
              {s.runs.map((r, i) => (
                <details key={r.at} className="group rounded-2xl border border-white/[0.08] bg-surface">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-body-15 text-ink [&::-webkit-details-marker]:hidden">
                    <span>
                      Answer {i + 1}
                      <span className="ml-3 text-body-13 text-ink-muted">{longDate(r.at)}, {r.named.length} tools</span>
                    </span>
                    <Chevron className="shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-90" />
                  </summary>
                  <div className="border-t border-white/[0.07] px-5 py-5">
                    <div className="max-w-[72ch] whitespace-pre-wrap break-words text-body-15 text-ink-secondary">{plain(r.answer)}</div>
                  </div>
                </details>
              ))}
            </div>
            <div className="mt-8 max-w-[66ch] space-y-3 text-body-13 text-ink-muted">
              <p>
                How we did it: the real ChatGPT app, United States, logged out. ChatGPT decided when to search the web. We counted every tool it
                offered as an option, once per answer. {n} answers is a small sample, and yours may differ.{" "}
                <Link href="/method" className={link}>Read the full method</Link>.
              </p>
              <p>These are ChatGPT’s suggestions, not our reviews. No brand pays to be listed. Prominelle (prominelle.com) makes an AI visibility tool. {s.note}</p>
            </div>
          </Block>

          {s.next.length > 0 && (
            <Block id="next" title="Read next">
              <ul className="max-w-3xl">
                {s.next.map(([href, label]) => (
                  <li key={href} className="border-b border-white/[0.07]">
                    <Link href={href} className="group flex min-h-14 items-center justify-between gap-4 py-3 text-body-15 text-ink-secondary transition-colors hover:text-ink">
                      {label}
                      <Chevron className="shrink-0 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Block>
          )}

          <Block id="more" title="More shortlists">
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {others.map((o) => (
                <li key={o.slug} className="border-b border-white/[0.07]">
                  <Link href={`/shortlists/${o.slug}`} className="group flex min-h-16 items-center gap-4 text-body-15 text-ink-secondary transition-colors hover:text-ink">
                    <span className="flex -space-x-1">
                      {o.brands.slice(0, 3).map((b) => <ToolLogo key={b.name} domain={b.domain} name={b.name} size={24} />)}
                    </span>
                    <span className="min-w-0 flex-1">{o.guide.h1}</span>
                    <Chevron className="shrink-0 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6"><Link href="/shortlists" className={`text-body-15 text-ink-secondary ${link}`}>See all shortlists</Link></p>
          </Block>
        </div>
        <ClosingBand
          title="Does ChatGPT recommend your product?"
          sub="Enter your website to see whether ChatGPT names you, who it names instead, and which pages it reads. The first scan is free."
          inputId="domain-shortlist"
        />
      </main>
      <Footer />
    </>
  );
}
