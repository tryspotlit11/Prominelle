import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getClient, listClients, saveExtraCountries } from "@/lib/clients";
import { getPlanId } from "@/lib/entitlements";
import { getPlan } from "@/lib/plans";
import { COUNTRIES } from "@/lib/markets";

/* Settings → Brands: the countries a brand is checked in besides its main
   one. One brand in one country is one tracked place (lib/plans.ts):
   Pro has 1, Growth 3. Enforced here, not only in the UI. */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { id?: string; countries?: unknown };
  const client = body.id ? await getClient(body.id, user.id) : null;
  if (!client) return NextResponse.json({ error: "Brand not found." }, { status: 404 });

  const valid = new Set(COUNTRIES.map((c) => c.code).filter((c) => c !== "global"));
  const wanted = Array.isArray(body.countries)
    ? [...new Set(body.countries.filter((c): c is string => typeof c === "string").map((c) => c.toLowerCase()))].filter((c) => valid.has(c))
    : [];

  const plan = getPlan(await getPlanId(user.id));
  if (plan.places !== null) {
    const others = (await listClients(user.id)).filter((c) => c.id !== client.id && c.status !== "archived");
    const used = others.reduce((n, c) => n + 1 + c.extraCountries.length, 0) + 1;
    const room = plan.places - used;
    if (wanted.length > Math.max(0, room)) {
      return NextResponse.json(
        {
          error:
            plan.id === "growth"
              ? `Growth tracks ${plan.places} places (a brand in a country is one place). Remove a brand or a country first.`
              : "Extra countries are on Growth: 3 places, checked every day.",
          upgradeUrl: plan.id === "growth" ? undefined : "/pricing",
        },
        { status: 402 },
      );
    }
  }

  await saveExtraCountries(client, wanted);
  return NextResponse.json({ countries: wanted });
}
