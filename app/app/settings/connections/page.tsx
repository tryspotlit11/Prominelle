import type { Metadata } from "next";
import { AiKeys, GscControl } from "@/components/app/settings/Connections";
import { SettingsCard, SettingsRow } from "@/components/app/settings/SettingsCard";
import { listKeys } from "@/lib/api-keys";
import { getCurrentUser } from "@/lib/auth";
import { getGscConnection, gscEnabled } from "@/lib/gsc";
import { headers } from "next/headers";
import { requestOrigin } from "@/lib/request-origin";
import Publishing from "@/components/app/settings/Publishing";
import { listConnections, publishKinds } from "@/lib/publish";
import { publishNote } from "@/lib/publish-notes";

export const metadata: Metadata = { title: "Connections" };

const GSC_NOTE: Record<string, string> = {
  connected: "Search Console is connected.",
  cancelled: "Google sign-in was cancelled. Nothing changed.",
  failed: "That didn't work. Try connecting again.",
  unavailable: "Search Console isn't set up on this server yet.",
};

/* Settings → Connections (18 Dec, steps 7 and 10):
   · Your AI: one address for the Prominelle MCP; the AI app opens Prominelle and the
     person presses Allow. It can read your visibility, moves and facts, and do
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
  const pubNote = publishNote(params.publish, params.app);
  /* back from an Allow screen with more than one blog: ask which */
  const choose = params.publish === "choose" && typeof params.app === "string" ? params.app : null;
  const mcpUrl = `${requestOrigin(await headers())}/mcp`;

  return (
    <>
      <SettingsCard id="publishing" title="Publishing" description="Send finished articles from Content to your site as drafts, in one click. On WordPress you can also publish from here, once you turn it on.">
        <SettingsRow title="Your site" description="Pick where your blog lives. It takes about a minute.">
          <Publishing initial={publishing} kinds={publishKinds()} note={pubNote} choose={choose} />
        </SettingsRow>
      </SettingsCard>

      <SettingsCard id="ai" title="Your AI" description="Use Prominelle inside ChatGPT, Claude, Codex or Cursor. Ask what to fix, and let it do the work in your code. Nothing is sent or published.">
        <SettingsRow title="Connect your AI" description="About a minute. No key to copy.">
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
