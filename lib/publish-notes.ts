/* What Settings → Connections says after an app sends the person back
   (?publish=…&app=…). Fixed texts and our own names only: nothing from the
   address is shown. No app = WordPress. */
import { PUBLISH_KINDS } from "@/lib/publish";

export function publishNote(status: unknown, app: unknown): { ok: boolean; text: string } | null {
  const k = app === undefined ? "WordPress" : PUBLISH_KINDS.find((x) => x.id === app)?.label;
  if (!k) return null;
  if (status === "connected") return { ok: true, text: `${k} is connected. Articles arrive as drafts.` };
  if (status === "cancelled") return { ok: false, text: `You didn't approve it in ${k}. Nothing changed.` };
  if (status === "failed") {
    const more = k === "WordPress" ? ", or connect with a password instead" : app === "notion" ? ". In Notion, tick the page where articles should go" : app === "webflow" ? ". The Webflow site needs a CMS collection with a rich text field" : "";
    return { ok: false, text: `Connecting ${k} didn't work. Try again${more}.` };
  }
  return null;
}
