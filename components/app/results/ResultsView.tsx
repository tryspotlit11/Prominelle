import Link from "next/link";
import Card from "@/components/app/report/Card";
import Kpi from "@/components/app/report/Kpi";
import Verdict from "@/components/app/report/Verdict";
import { ExternalIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, BTN_SECONDARY, EmptyState, formatDate } from "@/components/app/features/ui";
import type { ResultEntry, ResultStatus, ResultsReport } from "@/lib/results";

/* Results — one row per published page: the question it was written to
   win, before → after for that question, and whether ChatGPT now cites the
   page itself. Pages written but not live yet sit below, one step away. */

const STATUS: Record<ResultStatus, { label: string; cls: string }> = {
  working: { label: "Working", cls: "bg-[#4fd1a5]/[0.12] text-[#4fd1a5]" },
  flat: { label: "No change yet", cls: "bg-white/[0.06] text-ink-secondary" },
  down: { label: "Dropped", cls: "bg-danger/[0.1] text-danger" },
  not_asked: { label: "Not tracked: fix", cls: "bg-[#e5b567]/[0.12] text-[#e5b567]" },
  waiting: { label: "Waiting for next scan", cls: "border border-white/[0.1] text-ink-muted" },
};

function host(url: string | null) {
  if (!url) return "";
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname === "/" ? "" : u.pathname}`;
  } catch {
    return url;
  }
}

export default function ResultsView({ report, brand }: { report: ResultsReport; brand?: string | null }) {
  const { live, ready, totals } = report;

  if (live.length === 0 && ready.length === 0) {
    return (
      <EmptyState
        title="No results yet"
        action={
          <Link href="/app/content" className={BTN_PRIMARY}>
            Write your first page
          </Link>
        }
      >
        Write a page in Content, publish it on your site and paste the live link. From the next scan on, this page shows
        whether ChatGPT starts naming you for that question.
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Verdict
        tone={totals.working > 0 ? "good" : totals.live > 0 ? "mid" : "bad"}
        badge={`${totals.working}/${totals.live}`}
        badgeSub="working"
        headline={
          totals.live === 0 ? (
            <>Your pages are written. Publish one to start the before/after.</>
          ) : totals.working > 0 ? (
            <>
              {totals.working} of {totals.live} live {totals.live === 1 ? "page is" : "pages are"} working{brand ? ` for ${brand}` : ""}.
            </>
          ) : totals.waiting === totals.live ? (
            <>Your {totals.live === 1 ? "page is" : "pages are"} live. The next scan shows the first result.</>
          ) : (
            <>No change yet. AI usually needs a few weeks to find and trust a new page.</>
          )
        }
        sub={
          <>
            &ldquo;Working&rdquo; = ChatGPT names you more often than before, in at least 2 answers, or cites the page itself. We record what changed; we
            don&apos;t claim the page caused it.
          </>
        }
      />

      <div className="rr-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Pages live" hint="Pages you published and linked here, so every scan can check them." value={totals.live} />
        <Kpi label="Working" hint="Live pages where ChatGPT now names you more often for the question, or cites the page itself." value={totals.working} unit={`of ${totals.live}`} />
        <Kpi label="Times AI cited your pages" hint="Answers since publishing that listed one of these pages as a source." value={totals.citedPage} />
        <Kpi label="Ready to publish" hint="Pages written in Content that aren't live yet." value={ready.length} />
      </div>

      {live.length > 0 && (
        <Card id="live" title="Live pages" hint="Before = the last three answers to the question before you published. After = every answer since." bodyClassName="pb-2">
          <ul>
            {live.map((e) => (
              <Row key={e.piece.id} e={e} />
            ))}
          </ul>
        </Card>
      )}

      {ready.length > 0 && (
        <Card id="ready" title="Ready to publish" description="Publish on your site, then paste the live link in the page's Publish tab to start tracking." bodyClassName="pb-2">
          <ul>
            {ready.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 border-t border-white/[0.06] px-5 py-3 sm:px-6">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body-13 font-[500] text-ink">{p.title || p.prompt}</span>
                  <span className="block truncate text-[12px] text-ink-muted">Wins &ldquo;{p.prompt}&rdquo;</span>
                </span>
                <Link href={`/app/content/${p.id}`} className={`${BTN_SECONDARY} min-h-9 text-body-13`}>
                  Publish
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function Bar({ label, rate, named, runs, after }: { label: string; rate: number | null; named: number; runs: number; after?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="w-10 text-[11px] text-ink-muted">{label}</span>
      <span aria-hidden className="block h-1.5 w-20 overflow-hidden rounded-full bg-white/[0.07]">
        <span className={`rr-grow-x block h-full rounded-full ${after ? "bg-[#4fd1a5]" : "bg-white/35"}`} style={{ width: `${rate ?? 0}%` }} />
      </span>
      <span className="numeric w-20 text-[12px] text-ink-secondary">{runs ? `${named} of ${runs}` : "—"}</span>
    </span>
  );
}

function Row({ e }: { e: ResultEntry }) {
  const { piece, proof, status } = e;
  const st = STATUS[status];
  return (
    <li className="flex flex-col gap-3 border-t border-white/[0.06] px-5 py-4 sm:px-6 lg:flex-row lg:items-center">
      <div className="min-w-0 flex-1">
        <Link href={`/app/content/${piece.id}`} className="block truncate text-body-13 font-[500] text-ink hover:underline">
          {piece.title || piece.prompt}
        </Link>
        <p className="mt-0.5 truncate text-[12px] text-ink-muted">For &ldquo;{piece.prompt}&rdquo; · live since {formatDate(piece.publishedAt)}</p>
        {piece.publishedUrl && (
          <a href={piece.publishedUrl} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex max-w-full items-center gap-1 text-[12px] text-ink-secondary hover:text-ink">
            <span className="truncate">{host(piece.publishedUrl)}</span>
            <ExternalIcon size={11} className="shrink-0" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <Bar label="Before" rate={e.beforeRate} named={proof.before.named} runs={proof.before.runs} />
        <Bar label="After" rate={e.afterRate} named={proof.after.named} runs={proof.after.runs} after />
      </div>
      <span className="w-32 text-[12px] text-ink-muted">
        {proof.after.citedPage > 0 ? `Cited this page ${proof.after.citedPage}×` : proof.after.citedSite > 0 ? `Cited your site ${proof.after.citedSite}×` : "Not cited yet"}
      </span>
      {status === "not_asked" ? (
        <Link href={`/app/content/${piece.id}`} title="No scan asks this page's question yet" className={`w-fit shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-[550] hover:underline ${st.cls}`}>{st.label}</Link>
      ) : (
        <span className={`w-fit shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-[550] ${st.cls}`}>{st.label}</span>
      )}
    </li>
  );
}
