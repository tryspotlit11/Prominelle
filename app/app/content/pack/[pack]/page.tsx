import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import PageHeader from "@/components/app/PageHeader";
import PackView, { type LiveRow, type MainPage } from "@/components/app/packs/PackView";
import TrendLine from "@/components/app/packs/TrendLine";
import { LINK } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import { listPieces } from "@/lib/content/store";
import { loadPacks } from "@/lib/packs/build";
import { liveProof } from "@/lib/packs/proof";
import { listVersions } from "@/lib/packs/store";
import { CHANNELS, PACKS, isPackId } from "@/lib/packs/types";
import { listDashboardScans } from "@/lib/store";

export const metadata: Metadata = { title: "Content plan" };

export default async function PackPage({ params }: { params: Promise<{ pack: string }> }) {
  const { pack: id } = await params;
  if (!isPackId(id)) notFound();
  const [report, user] = await Promise.all([loadBrandReport(), getCurrentUser()]);
  if (!user) redirect(`/auth/sign-in?next=/app/content/pack/${id}`);
  const pack = report && (await loadPacks(report)).find((p) => p.id === id);
  if (!report || !pack) redirect("/app/content");

  const domain = report.model.you.domain ?? "";
  const [versions, pieces, scans] = await Promise.all([listVersions(user.id, domain, id), listPieces(user.id, domain), listDashboardScans()]);

  /* the site page is a normal content piece for one of the pack's questions */
  const keys = new Set(pack.questions.map((q) => q.key));
  const piece = pieces.find((p) => p.promptKey && keys.has(p.promptKey));
  const main: MainPage = piece
    ? { href: `/app/content/${piece.id}`, label: "Open page", liveUrl: piece.publishedUrl }
    : {
        href: `/app/content/new?prompt=${encodeURIComponent(pack.questions[0].key)}&format=${PACKS[id].format}`,
        label: "Write the page",
        liveUrl: null,
      };

  const mine = scans.filter((s) => s.domain === domain);
  const proof: LiveRow[] = [
    ...(piece?.publishedUrl && piece.publishedAt ? [{ label: "Page on your site", url: piece.publishedUrl, at: piece.publishedAt }] : []),
    ...versions.flatMap((v) => (v.liveUrl && v.liveAt ? [{ label: CHANNELS.find((c) => c.id === v.channel)!.label, url: v.liveUrl, at: v.liveAt }] : [])),
  ].map((l) => ({ ...l, ...liveProof(l.url, l.at, mine) }));

  return (
    <div className="flex flex-col gap-6">
      <Link href="/app/content" className={`self-start text-body-13 ${LINK}`}>
        ← All content
      </Link>
      <PageHeader
        title={pack.title}
        description={`AI doesn’t name you on ${pack.unnamed} of ${pack.questions.length}. One page and a few posts can cover them all.`}
        actions={<TrendLine trend={pack.trend} />}
      />
      <div className="flex flex-wrap gap-2 text-[12px]">
        {pack.byAi.map((a) => (
          <span key={a.ai} className="rounded-full border border-white/[0.08] px-3 py-1 text-ink-secondary">
            {a.ai}: named in <span className="font-[600] text-ink">{a.named}</span> of {a.total}
          </span>
        ))}
      </div>
      <details className="rounded-[14px] border border-white/[0.07] px-5 py-3">
        <summary className="cursor-pointer text-body-13 font-[500] text-ink">See the {pack.questions.length} questions{pack.rivals.length ? ` · AI names ${pack.rivals.slice(0, 3).map((r) => r.name).join(", ")}` : ""}</summary>
        <ul className="mt-3 flex flex-col gap-1.5 text-body-13 text-ink-secondary">
          {pack.questions.map((q) => (
            <li key={q.key}>
              {q.question}
              <span className="text-ink-faint">{q.missing.length ? ` — not named by ${q.missing.join(", ")}` : " — named"}</span>
            </li>
          ))}
        </ul>
      </details>
      <PackView pack={pack} brand={report.model.you.name} domain={domain} versions={versions} main={main} proof={proof} />
    </div>
  );
}
