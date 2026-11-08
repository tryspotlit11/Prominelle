import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import Wordmark from "@/components/chrome/Wordmark";
import DemoGuard from "@/components/app/overview/DemoGuard";
import OverviewReport from "@/components/app/overview/OverviewReport";
import { formatDate } from "@/components/app/features/ui";
import { PRICING } from "@/lib/plans";
import { countShareView, loadSharedReport, shareHeadline } from "@/lib/share";

/* The public share link for one scan (bet P2, 9 Nov 2026): the owner's
   Overview, read-only, for anyone with the link. No login, not indexed.
   Same OverviewReport and buildReport as /app and /demo, so it shows
   exactly what the owner sees. No account data: no email, no other brands,
   no app shell. A slim top bar and an end card carry the two next steps
   (track it weekly, or scan your own brand). Dynamic, so a link turned off
   stops working at once. */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const shared = await loadSharedReport(token);
  const robots = { index: false, follow: false };
  if (!shared) return { title: "Report not found", robots };
  const h = shareHeadline(shared.report);
  const title = `${h.brand}: ${h.line}`;
  const description = `${h.detail}. Real ChatGPT answers collected ${formatDate(shared.collectedAt)}: who it names, the answers, and the pages it read.`;
  return {
    title,
    description,
    robots,
    alternates: { canonical: null },
    openGraph: { type: "article", siteName: "Spotlit", title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SharedReportPage({ params }: Props) {
  const { token } = await params;
  const shared = await loadSharedReport(token);
  if (!shared) notFound();
  after(() => countShareView(token));

  const { report, collectedAt } = shared;
  const brand = report.model.you.name;
  const { founding } = PRICING;

  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-bg/90 backdrop-blur">
        <div className="mx-auto flex min-h-14 w-full max-w-[1180px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
          <Wordmark size="text-[18px]" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[12px] text-ink-secondary">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#4fd1a5]" />
            ChatGPT · real answers
          </span>
          <span className="text-[12px] text-ink-muted">Collected {formatDate(collectedAt)}</span>
          <a
            href="/scan?ref=share"
            className="ml-auto inline-flex min-h-9 items-center rounded-[10px] bg-accent px-3.5 text-body-13 font-[550] text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Run your own free scan
          </a>
        </div>
      </header>

      <main className="px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-10">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-8">
          <OverviewReport report={report} nextPage={null} shared />

          <section
            aria-labelledby="share-next"
            className="flex flex-col gap-5 rounded-[18px] border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8"
          >
            <div className="flex flex-col gap-2">
              <h2 id="share-next" className="text-title-24 text-ink">
                See this for {brand} every week
              </h2>
              <p className="max-w-[60ch] text-body-15 text-ink-secondary">
                These are real ChatGPT answers from {formatDate(collectedAt)}. Spotlit asks the same questions every week, shows who ChatGPT names
                and the pages it reads, and tells you which page to write or which site to get listed on next.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {/* plain <a>: a prefetch must never open a checkout */}
              <a
                href="/api/billing/checkout?interval=month"
                className="inline-flex min-h-11 items-center rounded-[12px] bg-accent px-5 text-body-15 font-[550] text-accent-ink transition-colors hover:bg-accent-hover"
              >
                Track this every week, ${founding.monthly}/mo founding price (first {founding.spots})
              </a>
              <a
                href="/scan?ref=share"
                className="inline-flex min-h-11 items-center rounded-[12px] border border-white/[0.12] px-5 text-body-15 font-[550] text-ink transition-colors hover:bg-white/[0.05]"
              >
                Run your own free scan
              </a>
            </div>
            <p className="text-[12px] text-ink-muted">Cancel any time. The founding price stays while you stay subscribed.</p>
          </section>
        </div>
      </main>

      <DemoGuard shared />
    </div>
  );
}
