import { firstPickCsv } from "@/lib/shortlists/first-pick";

/* Open data for the "who ChatGPT names first" study. Static. */
export const dynamic = "force-static";

export function GET() {
  return new Response(firstPickCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="prominelle-chatgpt-first-pick.csv"',
    },
  });
}
