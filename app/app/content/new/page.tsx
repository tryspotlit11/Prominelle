import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/app/PageHeader";
import NewContent from "@/components/app/content/NewContent";
import { BTN_PRIMARY, EmptyState } from "@/components/app/features/ui";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import { promptOptions } from "@/lib/content/options";
import { isFormat } from "@/lib/content/types";
import { getEntitlements } from "@/lib/entitlements";

export const metadata: Metadata = { title: "New page" };

/* Content · new: one screen. Pick the question (best opportunities first,
   or the one you came from), and everything else is filled from the
   data: page type with its reason, the search phrase, the elements. */
export default async function NewContentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [q, report, user] = await Promise.all([searchParams, loadBrandReport(), getCurrentUser()]);
  if (!report || !user) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="New page" />
        <EmptyState
          title="Run a scan first"
          action={
            <Link href="/scan" className={BTN_PRIMARY}>
              Run your first scan
            </Link>
          }
        >
          Pages are written from ChatGPT&apos;s real answers to your questions, so they need one scan.
        </EmptyState>
      </div>
    );
  }
  const ent = await getEntitlements(user.id);
  const options = promptOptions(report);
  const prompt = typeof q.prompt === "string" ? q.prompt : null;
  const mode = q.mode === "optimize" ? "optimize" : "write";
  /* From a This week move: the page type, notes and page to improve come pre-filled */
  const format = isFormat(q.format) ? q.format : null;
  const notes = typeof q.notes === "string" ? q.notes.slice(0, 600) : "";
  const url = typeof q.url === "string" ? q.url.slice(0, 300) : "";
  return (
    <NewContent
      options={options}
      initialKey={prompt && options.some((o) => o.key === prompt) ? prompt : (options[0]?.key ?? null)}
      initialMode={mode}
      initialFormat={format}
      initialNotes={notes}
      initialUrl={url}
      initialMoveId={typeof q.move === "string" ? q.move : null}
      domain={report.model.you.domain ?? ""}
      brand={report.model.you.name}
      left={ent.content.remaining}
      limit={ent.content.limit}
    />
  );
}
