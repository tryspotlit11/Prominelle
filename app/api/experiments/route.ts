import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  createExperiment,
  listExperiments,
  verifyExperimentOwner,
  setBaseline,
  startExperiment,
  completeExperiment,
} from "@/lib/experiments";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const domain = req.nextUrl.searchParams.get("domain") || undefined;
  const experiments = await listExperiments(user.id, domain);
  return NextResponse.json({ experiments });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const { domain, title, hypothesis, variable, changeDescription } = body;

  if (!domain || !title || !hypothesis || !variable) {
    return NextResponse.json(
      { error: "domain, title, hypothesis, and variable required" },
      { status: 400 },
    );
  }

  const experiment = await createExperiment({
    userId: user.id,
    domain,
    title,
    hypothesis,
    variable,
    changeDescription,
  });

  return NextResponse.json({ experiment }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const { id, action, scanId, score, rank, resultSummary, resultData } = body;

  if (!id || !action) {
    return NextResponse.json({ error: "id and action required" }, { status: 400 });
  }

  const owned = await verifyExperimentOwner(id, user.id);
  if (!owned) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let result;

  switch (action) {
    case "baseline":
      if (!scanId || score === undefined || rank === undefined) {
        return NextResponse.json({ error: "scanId, score, rank required for baseline" }, { status: 400 });
      }
      result = await setBaseline(id, scanId, score, rank);
      break;

    case "start":
      result = await startExperiment(id);
      break;

    case "complete":
      if (!scanId || score === undefined || rank === undefined) {
        return NextResponse.json({ error: "scanId, score, rank required for complete" }, { status: 400 });
      }
      result = await completeExperiment(id, scanId, score, rank, resultSummary || "", resultData);
      break;

    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }

  if (!result) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ experiment: result });
}
