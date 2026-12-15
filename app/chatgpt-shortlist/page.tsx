import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import Section from "@/components/site/Section";
import { SHORTLIST, formatDate } from "@/lib/shortlist";

export const metadata: Metadata = {
  title: "ChatGPT Shortlist: which software ChatGPT recommends — Spotlit",
  description:
    "Real ChatGPT answers to common software buying questions, asked several times each. See which brands it names, how often, and which pages it cites. Refreshed monthly.",
  alternates: { canonical: "/chatgpt-shortlist" },
};

export default function ShortlistHub() {
  const latest = SHORTLIST.map((p) => p.collectedAt).sort().at(-1);
  return (
    <PageShell
      eyebrow="ChatGPT Shortlist"
      title="Which software does ChatGPT recommend?"
      subtitle="We ask the real ChatGPT app common buying questions several times each and publish every brand it names, how often, and the pages it cites."
      planet={false}
      closingTitle={<>See your own shortlist.</>}
      closingSub="Check which brands ChatGPT names for your buyers' questions, and where it gets them. Free, no card."
    >
      <div className="window p-6 sm:p-8">
        <p className="text-body-17 text-ink-secondary">
          {SHORTLIST.length} buyer questions so far
          {latest && <>, last collected {formatDate(latest)}</>}. Each page shows how many answers named each brand, not
          one rank, because ChatGPT&apos;s list changes every time you ask.
        </p>
      </div>
      <Section label="Questions" flush className="!px-0">
        <ul className="grid gap-3 sm:grid-cols-2">
          {SHORTLIST.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/chatgpt-shortlist/${p.slug}`}
                className="block h-full rounded-xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-white/[0.16]"
              >
                <span className="block text-body-17 font-[500] text-ink">Best {p.topic}</span>
                <span className="mt-1 block text-body-13 text-ink-muted">
                  Most named: {p.brands.slice(0, 3).map((b) => b.name).join(", ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </PageShell>
  );
}
