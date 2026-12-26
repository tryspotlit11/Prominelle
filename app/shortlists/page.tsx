import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/chrome/Footer";
import Navbar from "@/components/chrome/Navbar";
import { CTA } from "@/lib/site-data";
import { SHORTLISTS } from "@/lib/shortlists";

export const metadata: Metadata = {
  title: "ChatGPT Shortlists: which SaaS tools ChatGPT recommends, by category",
  description:
    "Real ChatGPT answers to SaaS buyer questions: which brands it names, how often, and which pages it reads. Dated, repeated and checked by a person.",
  alternates: { canonical: "/shortlists" },
};

const link = "underline decoration-white/25 underline-offset-4 hover:text-ink hover:decoration-white";

export default function ShortlistsHub() {
  const latest = SHORTLISTS.map((s) => s.updated).sort().at(-1);
  const date = latest
    ? new Date(`${latest}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
    : "";
  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto max-w-5xl px-5 pb-20 pt-32 sm:px-6 sm:pt-40">
        <header className="max-w-3xl">
          <h1 className="text-display-64">ChatGPT Shortlists</h1>
          <p className="mt-5 text-body-17 leading-relaxed text-ink-secondary">
            Buyers now ask ChatGPT which tool to pick. We ask the same questions in the real ChatGPT app, several times each, and
            publish who it names, how often, and which pages it read to decide.
          </p>
          <p className="mt-5 text-body-13 text-ink-muted">
            Latest answers {date}. United States, logged out. A person checks every answer. Prominelle makes an AI visibility tool.
          </p>
        </header>

        <div className="mt-12 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
          <table className="w-full text-left text-[13px] leading-relaxed sm:text-body-15">
            <thead className="bg-white/[0.04] text-ink">
              <tr>
                <th scope="col" className="px-3 py-3 font-[550] sm:px-5">Question</th>
                <th scope="col" className="px-3 py-3 font-[550] sm:px-5">Named most often</th>
              </tr>
            </thead>
            <tbody>
              {SHORTLISTS.map((s) => (
                <tr key={s.slug} className="border-t border-white/[0.07] align-top">
                  <th scope="row" className="px-3 py-3 font-[500] sm:px-5">
                    <Link href={`/shortlists/${s.slug}`} className={`text-ink ${link}`}>{s.topic}</Link>
                  </th>
                  <td className="px-3 py-3 text-ink-secondary sm:px-5">
                    {s.brands.slice(0, 3).map((b) => `${b.name} (${b.runs}/${s.runs.length})`).join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="mt-12 max-w-3xl">
          <h2 className="text-title-24 text-ink">Why we publish these</h2>
          <p className="mt-3 text-body-15 leading-relaxed text-ink-secondary">
            Google shows ten links. ChatGPT shows a short list, and many buyers stop there. These pages show that list as it really is,
            with the sources behind it, so SaaS teams can see who gets recommended and why. We count how often a brand is named, not its
            position, because ChatGPT reorders its list between answers.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={CTA.primaryHref} className="btn-primary inline-flex min-h-10 items-center rounded-[10px] px-4 text-body-13 font-[500]">
              Check if ChatGPT names your brand
            </Link>
            <Link href="/blog/check-if-chatgpt-recommends-your-saas" className="inline-flex min-h-10 items-center rounded-[10px] border border-white/15 px-4 text-body-13 font-[500] text-ink hover:border-white/30">
              Do the check by hand
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
