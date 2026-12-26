import Link from "next/link";
import Footer from "@/components/chrome/Footer";
import Navbar from "@/components/chrome/Navbar";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import { CTA } from "@/lib/site-data";

/* One Prominelle-vs-X page, in the same layout as /compare/profound:
   quick answer, a dated side-by-side table with sources, where the other
   tool is better (said plainly), where Prominelle differs, and how to choose. */

export type SourceLink = { href: string; label: string };
export type Point = { title: string; text: string };

export const sourceLink = "underline decoration-white/25 underline-offset-4 hover:text-ink hover:decoration-white";

function Sources({ links }: { links: SourceLink[] }) {
  return (
    <>
      {links.map((l, i) => (
        <span key={l.href}>
          {i > 0 && " · "}
          {l.href.startsWith("/") ? (
            <Link href={l.href} className={sourceLink}>{l.label}</Link>
          ) : (
            <a href={l.href} className={sourceLink}>{l.label}</a>
          )}
        </span>
      ))}
    </>
  );
}

function Points({ id, title, points, sources }: { id: string; title: string; points: Point[]; sources?: SourceLink[] }) {
  return (
    <section aria-labelledby={id} className="mt-12 max-w-3xl sm:mt-16">
      <h2 id={id} className="text-title-24 text-ink">{title}</h2>
      <ul className="mt-4 list-disc space-y-3 pl-5 text-body-15 text-ink-secondary">
        {points.map((p) => (
          <li key={p.title}><strong className="text-ink">{p.title}</strong> {p.text}</li>
        ))}
      </ul>
      {sources && sources.length > 0 && (
        <p className="mt-4 text-body-13 text-ink-muted"><Sources links={sources} /></p>
      )}
    </section>
  );
}

export default function HeadToHead({
  path,
  title,
  intro,
  updated,
  them,
  checked,
  rows,
  theyLead,
  theyLeadSources,
  weDiffer,
  choose,
  related,
}: {
  /** "/compare/aiclicks" */
  path: string;
  title: string;
  intro: string;
  /** ISO date the facts were checked */
  updated: string;
  them: string;
  /** "Prices checked …" line with its sources */
  checked: { note: string; links: SourceLink[] };
  rows: [string, string, string][];
  theyLead: Point[];
  theyLeadSources?: SourceLink[];
  weDiffer: Point[];
  choose: string[];
  related: SourceLink[];
}) {
  const month = new Date(`${updated}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto max-w-5xl px-5 pb-20 pt-32 sm:px-6 sm:pt-40">
        <Breadcrumbs trail={[{ label: "Compare", href: "/compare" }, { label: title, href: path }]} className="mb-5" />
        <header className="max-w-3xl">
          <h1 className="text-display-64">{title}</h1>
          <p className="mt-5 text-body-17 leading-relaxed text-ink-secondary">{intro}</p>
          <div className="mt-5 text-body-13 text-ink-muted">
            Last updated <time dateTime={updated}>{month}</time>. Prominelle makes one of the two products on this page.
          </div>
        </header>

        <section aria-labelledby="comparison" className="mt-12 sm:mt-16">
          <h2 id="comparison" className="text-title-24 text-ink">Side-by-side comparison</h2>
          <p className="mt-2 text-body-13 text-ink-muted">
            {checked.note} <Sources links={checked.links} />
          </p>
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
            <table aria-labelledby="comparison" className="w-full table-fixed text-left text-[13px] leading-relaxed sm:text-body-15">
              <thead className="bg-white/[0.04] text-ink">
                <tr>
                  <th scope="col" className="w-1/4 px-2.5 py-3 font-[550] sm:px-5">Feature</th>
                  <th scope="col" className="px-2.5 py-3 font-[550] sm:px-5">Prominelle</th>
                  <th scope="col" className="px-2.5 py-3 font-[550] sm:px-5">{them}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, prominelle, other]) => (
                  <tr key={label} className="border-t border-white/[0.07] align-top">
                    <th scope="row" className="px-2.5 py-3 font-[500] text-ink sm:px-5 sm:py-4">{label}</th>
                    <td className="px-2.5 py-3 text-ink-secondary sm:px-5 sm:py-4">{prominelle}</td>
                    <td className="px-2.5 py-3 text-ink-secondary sm:px-5 sm:py-4">{other}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <Points id="they-lead" title={`Where ${them} is better`} points={theyLead} sources={theyLeadSources} />
        <Points id="we-differ" title="Where Prominelle is different" points={weDiffer} />

        <section aria-labelledby="choose" className="mt-12 max-w-3xl sm:mt-16">
          <h2 id="choose" className="text-title-24 text-ink">How to choose</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-body-15 text-ink-secondary">
            {choose.map((c) => <li key={c}>{c}</li>)}
          </ol>
          <p className="mt-4 text-body-13 text-ink-muted">Related: <Sources links={related} /></p>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/tools/chatgpt-visibility-checker" className="btn-primary inline-flex min-h-10 items-center rounded-[10px] px-4 text-body-13 font-[500]">
            Check your ChatGPT visibility free
          </Link>
          <Link href={CTA.primaryHref} className="inline-flex min-h-10 items-center rounded-[10px] border border-white/15 px-4 text-body-13 font-[500] text-ink hover:border-white/30">
            Run a free Prominelle scan
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
