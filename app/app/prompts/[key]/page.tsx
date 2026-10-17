import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Favicon from "@/components/home/Favicon";
import BrandHeader from "@/components/app/report/BrandHeader";
import BrandLogo from "@/components/app/report/BrandLogo";
import Card from "@/components/app/report/Card";
import Kpi from "@/components/app/report/Kpi";
import LatestAnswers from "@/components/app/report/LatestAnswers";
import { RunDots } from "@/components/app/report/PromptsView";
import SourceTag, { sourceStatus } from "@/components/app/report/SourceTag";
import TabPanels from "@/components/app/report/TabPanels";
import Verdict from "@/components/app/report/Verdict";
import { pct, shortDate } from "@/components/app/report/format";
import { KIND_COLOR, KIND_NAME, KIND_ORDER } from "@/components/app/report/palette";
import { ArrowRightIcon, ExternalIcon } from "@/components/app/features/icons";
import { BTN_PRIMARY, LINK, formatDate } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { getAuditSiteByDomain } from "@/lib/audit";
import { loadBrandReport } from "@/lib/brand-report";
import { listPromptFanOuts, normQuestion } from "@/lib/fan-outs";
import { UNRANKED } from "@/lib/verdict";
import { isGap, type SourceKind } from "@/lib/report-metrics";

export const metadata: Metadata = { title: "Prompt" };

/* Visibility · one prompt — RadarKit's prompt page: the question as the
   title, its verdict, and four tabs (Summary · Answers · Sources ·
   Searches). Everything is scoped to this one question. */
export default async function PromptPage({
  params,
  searchParams,
}: {
  params: Promise<{ key: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ key: rawKey }, query] = await Promise.all([params, searchParams]);
  /* A prompt page ignores the question-type filter: it is one prompt. */
  const report = await loadBrandReport({ ...query, type: undefined });
  if (!report) notFound();

  const { model } = report;
  const key = safeDecode(rawKey);
  const prompt = model.prompts.find((p) => p.key === key || p.key === rawKey);
  if (!prompt) notFound();

  const you = model.you;
  const runs = prompt.history;
  const latest = runs[0];
  const first = runs[runs.length - 1];
  const sites = Object.fromEntries(model.domains.map((d) => [d.domain, { kind: d.kind, mentionsYou: d.mentionsYou }]));
  const brandList = model.brands.map(({ name, domain, isYou }) => ({ name, domain, isYou }));
  const domainOf = new Map(model.brands.map((b) => [b.name, b.domain]));

  /* Who this question favours: every brand its answers named. */
  const names = new Set<string>([you.name]);
  for (const r of runs) for (const n of Object.keys(r.places)) names.add(n);
  const favour = [...names]
    .map((name) => {
      const isYou = name === you.name;
      const hits = runs.filter((r) => (isYou ? r.youNamed : r.places[name] !== undefined));
      const placed = hits.map((r) => r.places[name]).filter((p): p is number => p !== undefined && p !== UNRANKED);
      return { name, isYou, count: hits.length, avg: placed.length ? placed.reduce((a, b) => a + b, 0) / placed.length : null };
    })
    .filter((b) => b.count > 0 || b.isYou)
    .sort((a, b) => b.count - a.count || (a.avg ?? 99) - (b.avg ?? 99) || Number(b.isYou) - Number(a.isYou));
  const leader = favour.find((b) => !b.isYou) ?? null;

  /* Pages this prompt's answers read, most read first. */
  const pageMap = new Map<string, { url: string; title: string; domain: string; count: number }>();
  for (const r of runs)
    for (const s of r.sources) {
      const e = pageMap.get(s.url) ?? { ...s, count: 0 };
      e.count += 1;
      pageMap.set(s.url, e);
    }
  const pages = [...pageMap.values()].sort((a, b) => b.count - a.count);
  const mix = new Map<SourceKind, { count: number; domains: Set<string> }>();
  for (const p of pages) {
    const kind = sites[p.domain]?.kind ?? "web";
    const e = mix.get(kind) ?? { count: 0, domains: new Set() };
    e.count += p.count;
    e.domains.add(p.domain);
    mix.set(kind, e);
  }
  const mixTotal = [...mix.values()].reduce((s, e) => s + e.count, 0) || 1;
  const mixRows = KIND_ORDER.filter((k) => mix.has(k)).map((k) => ({ kind: k, ...mix.get(k)! }));

  /* Searches behind the answers, and the predicted fan-outs if any. */
  const searches = new Map<string, number>();
  for (const r of runs) searches.set(r.search, (searches.get(r.search) ?? 0) + 1);
  const user = await getCurrentUser();
  const site = user && you.domain ? await getAuditSiteByDomain(user.id, you.domain) : null;
  const predicted = site
    ? ((await listPromptFanOuts(site.id)).find((f) => normQuestion(f.question) === normQuestion(prompt.question))?.searches ?? [])
    : [];

  const gap =
    latest?.sources.find((s) => isGap({ kind: sites[s.domain]?.kind ?? "web", mentionsYou: Boolean(sites[s.domain]?.mentionsYou) })) ?? null;
  const repeat = report.repeat[prompt.key] ?? null;
  const tab = typeof query.tab === "string" ? query.tab : null;

  const summary = (
    <div className="flex flex-col gap-4">
      <div className="rr-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Visibility rate" hint="Of this prompt's answers, the share that named you." value={Math.round(prompt.coverage)} suffix="%" />
        <Kpi label="Named in" hint="Answers to this prompt that named you, out of every answer to it." value={prompt.named} unit={`of ${prompt.runs} ${prompt.runs === 1 ? "answer" : "answers"}`} />
        <Kpi
          label="Average position"
          hint="Your average place when this prompt's answers ranked brands. Lower is better."
          value={prompt.avgPosition === null ? null : Math.round(prompt.avgPosition * 10) / 10}
          decimals={1}
          prefix="#"
        />
        <Kpi label="Pages read" hint="Distinct web pages the answers to this prompt were built from." value={pages.length} unit={`on ${new Set(pages.map((p) => p.domain)).size} sites`} />
      </div>

      <div className="rr-stagger grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card id="favours" title="Who this question favours" hint="Every brand this prompt's answers named, by how many answers named it. The place is its average position in the answers' lists.">
          <ol className="flex flex-col pb-2">
            {favour.map((b, i) => (
              <li key={b.name} className={`flex items-center gap-3 border-t border-white/[0.06] px-5 py-2.5 sm:px-6 ${b.isYou ? "bg-spot/[0.05]" : ""}`}>
                <span className="numeric w-5 text-[12px] text-ink-muted">{i + 1}</span>
                <BrandLogo name={b.name} domain={b.isYou ? you.domain : (domainOf.get(b.name) ?? null)} size={20} you={b.isYou} />
                <span className={`w-40 truncate text-body-13 ${b.isYou ? "font-[550] text-spot" : "text-ink"}`}>{b.name}</span>
                <span aria-hidden className="block h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <span
                    className={`rr-grow-x block h-full rounded-full ${b.isYou ? "bg-spot" : "bg-white/30"}`}
                    style={{ width: `${(b.count / Math.max(1, prompt.runs)) * 100}%`, ["--d" as string]: `${100 + i * 60}ms` }}
                  />
                </span>
                <span className="numeric w-12 text-right text-body-13 text-ink-secondary">
                  {b.count}/{prompt.runs}
                </span>
                <span className="numeric w-12 text-right text-[12px] text-ink-muted">{b.avg ? `#${b.avg.toFixed(1)}` : "—"}</span>
              </li>
            ))}
          </ol>
        </Card>

        <div className="flex flex-col gap-4">
          <Card id="run-by-run" title="Your result, run by run" hint="Every time we asked this prompt, oldest to newest." bodyClassName="px-5 pb-5 sm:px-6">
            <RunDots trend={prompt.trend} named={prompt.named} runs={prompt.runs} />
            <ol className="mt-4 flex flex-wrap gap-2">
              {prompt.trend.map((t, i) => (
                <li
                  key={i}
                  className={`rr-pop flex min-w-[5.5rem] flex-col rounded-[10px] border px-3 py-2 ${t.named ? "border-accent/35 bg-accent/[0.07]" : "border-white/[0.07] bg-white/[0.02]"}`}
                  style={{ ["--d" as string]: `${80 + i * 50}ms` }}
                >
                  <span className="text-[11px] text-ink-muted">{shortDate(t.date)}</span>
                  <span className={`numeric text-body-13 font-[550] ${t.named ? "text-accent" : "text-ink-muted"}`}>{t.named ? (t.place ? `#${t.place}` : "Named") : "Not named"}</span>
                </li>
              ))}
            </ol>
            {repeat && (
              <p className="mt-4 rounded-[12px] border border-white/[0.07] bg-white/[0.02] p-3 text-body-13 text-ink-secondary">
                <span className="font-[550] text-ink">Consistency: </span>
                in the latest scan we asked this {repeat.runCount === 1 ? "once" : `${repeat.runCount} times`}; you were named in{" "}
                <span className="text-ink">
                  {repeat.positions.filter((p) => p !== null).length} of {repeat.runCount}
                </span>
                {repeat.positions.some((p) => p !== null) && <> at {repeat.positions.map((p) => (p === null ? "—" : `#${p}`)).join(", ")}</>}.
              </p>
            )}
          </Card>

          <Card id="next-step" title="Next step" bodyClassName="px-5 pb-5 sm:px-6">
            <p className="text-body-13 text-ink-secondary">
              {!latest?.youNamed && gap ? (
                <>
                  The latest answer leaned on <span className="text-ink">{gap.domain}</span>, which doesn&apos;t mention {you.name} yet. Getting listed there is the most direct way into this answer.
                </>
              ) : !latest?.youNamed ? (
                <>Publish a clear page on your own site that answers this exact question, then check again.</>
              ) : (
                <>You&apos;re in this answer. Keep the pages that mention you current so you stay in it.</>
              )}
            </p>
            <Link href={`/app/content/new?prompt=${encodeURIComponent(prompt.key)}`} className={`mt-2 inline-flex min-h-9 items-center gap-1.5 text-body-13 ${LINK}`}>
              Write a page for this question
              <ArrowRightIcon size={13} />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );

  const answers = (
    <Card id="answers" title="Every answer" hint="Each time we asked this prompt. Open one to read it in full." description="Open an answer to read it, with every brand marked and every page it read.">
      <LatestAnswers runs={runs} brands={brandList} you={you} sites={sites} showPrompt={false} />
    </Card>
  );

  const sources = (
    <div className="flex flex-col gap-4">
      <Card id="content-mix" title="What kind of pages it reads" hint="The pages behind this prompt's answers, grouped by type. Leaders are the most-read sites of each type." bodyClassName="px-5 pb-5 sm:px-6">
        <div aria-hidden className="flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-white/[0.04]">
          {mixRows.map((m, i) => (
            <span key={m.kind} className="rr-grow-x h-full" style={{ width: `${(m.count / mixTotal) * 100}%`, background: KIND_COLOR[m.kind], ["--d" as string]: `${120 + i * 70}ms` }} />
          ))}
        </div>
        <ul className="mt-4 flex flex-col">
          {mixRows.map((m) => (
            <li key={m.kind} className="flex items-center gap-3 border-t border-white/[0.06] py-2.5 text-body-13 first:border-t-0">
              <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: KIND_COLOR[m.kind] }} />
              <span className="w-40 text-ink">{KIND_NAME[m.kind]}</span>
              <span className="flex flex-1 -space-x-1">
                {[...m.domains].slice(0, 5).map((d) => (
                  <span key={d} className="rounded-full ring-2 ring-[#121212]">
                    <Favicon domain={d} size={18} />
                  </span>
                ))}
              </span>
              <span className="numeric text-ink-secondary">{pct((m.count / mixTotal) * 100)}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card id="pages" title="Pages it read" hint="Every page this prompt's answers were built from. Gaps are pages AI trusts that don't mention you yet.">
        {pages.length === 0 ? (
          <p className="px-5 pb-6 text-body-13 text-ink-muted sm:px-6">No pages were recorded for this prompt.</p>
        ) : (
          <ul className="flex flex-col">
            {pages.map((p) => {
              const info = sites[p.domain];
              return (
                <li key={p.url} className="flex items-center gap-3 border-t border-white/[0.06] px-5 py-3 sm:px-6">
                  <Favicon domain={p.domain} size={18} />
                  <span className="min-w-0 flex-1">
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-body-13 font-[500] text-ink hover:text-accent">
                      <span className="truncate">{p.title}</span>
                      <ExternalIcon size={12} className="shrink-0 text-ink-faint" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                    <span className="mt-0.5 block truncate text-[12px] text-ink-muted">
                      {p.domain} · {KIND_NAME[info?.kind ?? "web"]}
                    </span>
                  </span>
                  <span className="numeric hidden text-[12px] text-ink-muted sm:inline">read {p.count}×</span>
                  <SourceTag status={sourceStatus(info?.kind, info?.mentionsYou ?? false)} />
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );

  const searchPanel = (
    <Card
      id="searches"
      title="Searches behind the answers"
      hint="Before writing an answer, the engine searches the web. These are the searches it ran for this prompt."
      description="What the engine looked up before it answered."
      bodyClassName="px-5 pb-5 sm:px-6"
    >
      <ul className="flex flex-col gap-2">
        {[...searches.entries()].map(([q, n]) => (
          <li key={q} className="flex items-center gap-3 rounded-[12px] border border-white/[0.07] bg-white/[0.02] px-4 py-3">
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className="shrink-0 text-ink-muted">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="min-w-0 flex-1 text-body-13 text-ink">{q}</span>
            <span className="numeric rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-[600] text-accent">×{n}</span>
          </li>
        ))}
      </ul>
      {predicted.length > 0 ? (
        <div className="mt-5">
          <h3 className="flex items-center gap-2 text-body-13 font-[550] text-ink">
            Predicted fan-out searches
            <span className="rounded-full border border-white/[0.2] bg-white/[0.05] px-2 py-px text-[10px] font-[600] tracking-wide text-ink-secondary uppercase">Predicted</span>
          </h3>
          <p className="mt-0.5 text-[12px] text-ink-muted">Searches an AI app would likely run for this question, checked against your pages.</p>
          <ul className="mt-3 flex flex-col gap-1.5">
            {predicted.map((q) => (
              <li key={q.query} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[10px] border border-white/[0.06] bg-white/[0.015] px-3 py-2">
                <span className="min-w-0 flex-1 text-body-13 text-ink">{q.query}</span>
                {q.isGap || !q.matchedUrl ? (
                  <span className="rounded-full bg-danger/[0.1] px-2 py-0.5 text-[11px] font-[600] text-danger">No page yet</span>
                ) : (
                  <a href={q.matchedUrl} target="_blank" rel="noopener noreferrer" className="max-w-[16rem] truncate rounded-full bg-[#4fd1a5]/[0.1] px-2 py-0.5 text-[11px] font-[600] text-[#4fd1a5]">
                    ✓ {q.matchedUrl.replace(/^https?:\/\/(www\.)?/, "")}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-4 rounded-[12px] border border-white/[0.07] bg-white/[0.015] p-4">
          <p className="text-body-13 text-ink-secondary">
            Real AI apps split one question into several hidden searches (fan-outs) and read the pages those return. Predict them to see which ones your site already answers.
          </p>
          <Link href="/app/fan-outs" className={`mt-2 inline-flex min-h-9 items-center gap-1.5 text-body-13 ${LINK}`}>
            Open AI searches
            <ArrowRightIcon size={13} />
          </Link>
        </div>
      )}
    </Card>
  );

  return (
    <div className="flex flex-col gap-6">
      <BrandHeader
        report={report}
        page="Prompt"
        crumbs={[{ label: "Prompts", href: "/app/prompts" }]}
        title={prompt.question}
        showKinds={false}
        actions={
          prompt.kind !== "Your brand" ? (
            <Link href={`/app/content/new?prompt=${encodeURIComponent(prompt.key)}`} className={BTN_PRIMARY}>
              Write a page for this
            </Link>
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">
        <span className="rounded-full border border-white/[0.08] px-2.5 py-1 text-ink-secondary">{prompt.kind}</span>
        <span className="rounded-full border border-white/[0.08] px-2.5 py-1">Tracked since {formatDate(first?.date)}</span>
        <span className="rounded-full border border-white/[0.08] px-2.5 py-1">
          {prompt.runs} {prompt.runs === 1 ? "run" : "runs"}
        </span>
        <span className="rounded-full border border-white/[0.08] px-2.5 py-1">Last answer {formatDate(latest?.date)}</span>
      </div>

      <Verdict
        tone={prompt.named === prompt.runs ? "good" : prompt.named > 0 ? "mid" : "bad"}
        badge={`${prompt.named}/${prompt.runs}`}
        badgeSub="named"
        headline={
          prompt.named === prompt.runs ? (
            <>AI names you every time it answers this.</>
          ) : prompt.named > 0 ? (
            <>
              AI names you in {prompt.named} of {prompt.runs} answers to this.
            </>
          ) : (
            <>AI doesn&apos;t name you for this question.</>
          )
        }
        sub={
          leader ? (
            <>
              {prompt.avgPosition !== null && <>Your average place is #{prompt.avgPosition.toFixed(1)}. </>}
              {leader.name} is named in {leader.count} of {prompt.runs}
              {leader.avg !== null && <> at #{leader.avg.toFixed(1)}</>}.
            </>
          ) : (
            <>No other tracked brand is named here.</>
          )
        }
      />

      <TabPanels
        label="Prompt"
        initial={tab}
        tabs={[
          { id: "summary", label: "Summary" },
          { id: "answers", label: "Answers", count: runs.length },
          { id: "sources", label: "Sources", count: pages.length },
          { id: "searches", label: "Searches", count: searches.size + predicted.length },
        ]}
        panels={{ summary, answers, sources, searches: searchPanel }}
      />
    </div>
  );
}

function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}
