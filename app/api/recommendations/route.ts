import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  listRecommendations,
  getRecommendationById,
  updateRecommendationStatus,
  type RecommendationStatus,
} from "@/lib/recommendations";
import { getScan, getPreviousScan } from "@/lib/store";
import { getEntitlements, assertCan } from "@/lib/entitlements";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const domain = req.nextUrl.searchParams.get("domain");
  if (!domain) {
    return NextResponse.json({ error: "domain required" }, { status: 400 });
  }

  const statusParam = req.nextUrl.searchParams.get("status");
  const statuses = statusParam
    ? (statusParam.split(",") as RecommendationStatus[])
    : undefined;

  const recs = await listRecommendations(user.id, domain, statuses);
  return NextResponse.json({ recommendations: recs });
}

const VALID_STATUSES: RecommendationStatus[] = ["suggested", "todo", "done", "archived"];

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const { id, status, scanIdAfter } = body as {
    id: string;
    status: RecommendationStatus;
    scanIdAfter?: string;
  };

  if (!id || !status || !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: "id and valid status required" }, { status: 400 });
  }

  const rec = await getRecommendationById(id, user.id);
  if (!rec) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (status === "done") {
    const ent = await getEntitlements(user.id);
    const gate = await assertCan(user.id, "fix", ent);
    if (!gate.ok) {
      return NextResponse.json(
        { error: gate.reason, upgradeUrl: gate.upgradeUrl, usage: ent.fixes },
        { status: 402 },
      );
    }
  }

  let outcome: Parameters<typeof updateRecommendationStatus>[2];

  if (status === "done") {
    const [beforeScan, afterScan] = await Promise.all([
      getScan(rec.scanId),
      scanIdAfter ? getScan(scanIdAfter) : getPreviousScan(rec.domain),
    ]);
    if (beforeScan && afterScan) {
      outcome = {
        scoreBefore: beforeScan.score,
        scoreAfter: afterScan.score,
        rankBefore: beforeScan.rank,
        rankAfter: afterScan.rank,
        scanIdBefore: beforeScan.id,
        scanIdAfter: afterScan.id,
      };
    }
  }

  const updated = await updateRecommendationStatus(id, status, outcome);
  if (!updated) {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  return NextResponse.json({ recommendation: updated });
}
