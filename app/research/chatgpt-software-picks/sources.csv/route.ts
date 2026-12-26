import { sourcesCsv } from "@/lib/shortlists/study";

/* Open data for the "What ChatGPT picks" study. Static, built from the saved answers. */
export const dynamic = "force-static";

export function GET() {
  return new Response(sourcesCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="prominelle-chatgpt-software-sources.csv"',
    },
  });
}
