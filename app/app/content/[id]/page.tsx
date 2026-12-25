import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Studio from "@/components/app/content/Studio";
import { getCurrentUser } from "@/lib/auth";
import { loadBrandReport } from "@/lib/brand-report";
import { promptOptions } from "@/lib/content/options";
import { pageProof } from "@/lib/content/proof";
import { getPiece } from "@/lib/content/store";
import { findClient } from "@/lib/clients";
import { trackingState } from "@/lib/tracking";

export const metadata: Metadata = { title: "Content" };

/* One content piece: research → sources → outline → write → publish, and
   the before/after result once it is live (lib/content/proof.ts). */
export default async function ContentPiecePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  const piece = await getPiece((await params).id, user.id);
  if (!piece) notFound();
  /* the report is the same brand only when the domains match: proof once
     live, and the cited sites' logos while research runs */
  const needs = piece.status === "published" || piece.stage === "researching";
  const report = needs ? await loadBrandReport() : null;
  const same = report && report.model.you.domain === piece.domain ? report : null;
  const proof = same && piece.status === "published" && piece.settings.verifiedLiveAt ? pageProof(piece, same.history) : null;
  const sites = same && piece.stage === "researching" ? (promptOptions(same).find((o) => o.key === piece.promptKey)?.sites ?? []) : [];
  const client = piece.status === "published" && piece.settings.verifiedLiveAt ? await findClient(user.id, piece.domain).catch(() => null) : null;
  const tracking = client ? await trackingState(client, [{ key: piece.prompt, question: piece.prompt }]).catch(() => null) : null;
  return <Studio initial={piece} proof={proof} sites={sites} tracking={tracking} />;
}
