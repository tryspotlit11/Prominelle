import type { Metadata } from "next";
import { AiKeys, GscControl } from "@/components/app/settings/Connections";
import { SettingsCard, SettingsRow } from "@/components/app/settings/SettingsCard";
import { listKeys } from "@/lib/api-keys";
import { getCurrentUser } from "@/lib/auth";
import { getGscConnection, gscEnabled } from "@/lib/gsc";
import { siteOrigin } from "@/lib/site-url";
import Publishing from "@/components/app/settings/Publishing";
import { listConnections, PUBLISH_KINDS } from "@/lib/publish";

export const metadata: Metadata = { title: "Connections" };

const GSC_NOTE: Record<string, string> = {
  connected: "Search Console is connected.",
  cancelled: "Google sign-in was cancelled. Nothing changed.",
  failed: "That didn't work. Try connecting again.",
  unavailable: "Search Console isn't set up on this server yet.",
};

/* Settings → Connections (18 Dec, steps 7 and 10):
   · Your AI: a personal key for the Spotlit MCP, so Claude Code, Cursor,
     VS Code or Windsurf can read your visibility, moves and facts, and do
     a move in your codebase.
   · Google Search Console: Google clicks to a page before and after a
     move, and your real searches as seeds for Prompt research. */
export default async function ConnectionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const [keys, gsc, publishing] = user
    ? await Promise.all([listKeys(user.id), getGscConnection(user.id).catch(() => null), listConnections(user.id).catch(() => [])])
    : [[], null, []];
  const note = typeof params.gsc === "string" ? GSC_NOTE[params.gsc] : null;
  const mcpUrl = `${siteOrigin()}/api/mcp`;

  return (
    <>
      <SettingsCard id="publishing" title="Publishing" description="Send finished articles from Content to your site as drafts, in one click. You read them there and press Publish.">
        <SettingsRow title="Your CMS" description="WordPress, Ghost, Webflow, Shopify, or any other tool through a webhook (Zapier, Make, n8n).">
          <Publishing initial={publishing} kinds={PUBLISH_KINDS} />
        </SettingsRow>
      </SettingsCard>

      <SettingsCard id="ai" title="Your AI" description="Connect Claude Code, Cursor, VS Code or Windsurf to Spotlit (MCP). Your AI can then read your visibility, moves and facts, and do a move right in your codebase. It reads; you approve every change.">
        <SettingsRow title="Spotlit MCP" description={<>Server: <code className="text-[12px]">{mcpUrl}</code></>}>
          <AiKeys initial={keys} url={mcpUrl} />
        </SettingsRow>
      </SettingsCard>

      {/* hidden until the server has a Google OAuth client: a card that can't connect only looks broken */}
      {(gscEnabled() || gsc) && (
      <SettingsCard id="gsc" title="Google Search Console" description="Read-only. Shows Google clicks to a page before and after a move, and uses your real Google searches to suggest questions to track.">
        <SettingsRow
          title={gsc ? `Connected${gsc.email ? ` as ${gsc.email}` : ""}` : "Not connected"}
          description={
            note ??
            (gsc
              ? `${gsc.sites.length} ${gsc.sites.length === 1 ? "property" : "properties"} found. Connected ${new Date(gsc.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}.`
              : gscEnabled()
                ? "Sign in with the Google account that owns your site in Search Console."
                : "Search Console isn't set up on this server yet.")
          }
          control={<GscControl connected={Boolean(gsc)} />}
        />
      </SettingsCard>
      )}
    </>
  );
}
