import { FACTS } from "@/lib/site-data";
import { FACT_BLOCKS, KEY_PAGES } from "@/components/site/pages/trust/ai-facts-data";
import { siteOrigin } from "@/lib/site-url";

/* /llms.txt — the same neutral facts as /ai-facts, as plain text
   (llmstxt.org shape: H1, one-line summary, sections, link lists).
   Built at build time from lib/site-data.ts, so it can't drift from the
   site. Facts only: it gives AI assistants no instructions. */

export const dynamic = "force-static";

const base = siteOrigin();
const url = (href: string) => (href.startsWith("http") ? href : `${base}${href}`);

function build(): string {
  const [what, ...rest] = FACT_BLOCKS;
  const out: string[] = [];

  out.push("# Prominelle", "");
  out.push(`> ${what.items[0]}`, "");
  out.push(`Last reviewed: ${FACTS.lastReviewed}`, "");
  for (const line of what.items.slice(1)) out.push(line);
  out.push("");

  for (const b of rest) {
    out.push(`## ${b.title}`, "");
    for (const t of b.items) out.push(`- ${t}`);
    if (b.links?.length) {
      out.push("");
      for (const l of b.links) out.push(`- [${l.label}](${url(l.href)})`);
    }
    out.push("");
  }

  out.push("## Pages", "");
  for (const p of KEY_PAGES) out.push(`- [${p.label}](${url(p.href)}): ${p.desc}`);
  out.push(`- [Prominelle facts](${url("/ai-facts")}): This information as a web page`);
  out.push("");

  return out.join("\n");
}

export function GET() {
  return new Response(build(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
