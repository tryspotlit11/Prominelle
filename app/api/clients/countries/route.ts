import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getClient, saveExtraCountries } from "@/lib/clients";
import { getPlanId } from "@/lib/entitlements";
import { getPlan } from "@/lib/plans";
import { COUNTRIES } from "@/lib/markets";
import { questionBudget, trackedSet } from "@/lib/tracking";

/* Settings → Brands: the countries a brand is checked in besides its main
   one. Open on every paid plan (23 Dec). Each country asks the brand's
   questions again, so it uses that many questions from the plan's budget
   (lib/plans.ts): 25 questions in a second country use 25 more. Enforced
   here, not only in the UI. */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { id?: string; countries?: unknown };
  const client = body.id ? await getClient(body.id, user.id) : null;
  if (!client) return NextResponse.json({ error: "Brand not found." }, { status: 404 });

  const valid = new Set(COUNTRIES.map((c) => c.code).filter((c) => c !== "global"));
  const wanted = Array.isArray(body.countries)
    ? [...new Set(body.countries.filter((c): c is string => typeof c === "string").map((c) => c.toLowerCase()))].filter((c) => valid.has(c)).slice(0, 5)
    : [];

  const plan = getPlan(await getPlanId(user.id));
  if (plan.id === "free" && wanted.length) {
    return NextResponse.json({ error: "Tracking more countries starts with Pro.", upgradeUrl: "/pricing" }, { status: 402 });
  }
  /* removing a country always works; adding one must fit the budget */
  if (plan.questions !== null && wanted.length > client.extraCountries.length) {
    const [budget, tracked] = await Promise.all([questionBudget(user.id), trackedSet(client)]);
    const after = budget.used + tracked.used * (wanted.length - client.extraCountries.length);
    if (after > plan.questions) {
      const left = Math.max(0, plan.questions - budget.used);
      return NextResponse.json(
        {
          error: `A new country asks this brand's ${tracked.used} questions again, and ${left} of your ${plan.questions} are left. Stop some questions first${plan.id === "growth" ? "" : `, or move to Growth (${getPlan("growth").questions} questions)`}.`,
          upgradeUrl: plan.id === "growth" ? undefined : "/pricing",
        },
        { status: 402 },
      );
    }
  }

  await saveExtraCountries(client, wanted);
  return NextResponse.json({ countries: wanted });
}
