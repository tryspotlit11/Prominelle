import type { DocPage } from "../types";

export const page: DocPage = {
  slug: "connect-ai",
  group: "improve",
  title: "Connect your AI",
  lead: "Use Prominelle inside ChatGPT, Claude, Claude Code, Codex, Cursor or VS Code. One address, one Allow button.",
  icon: "fix",
  updated: "2026-12-20",
  appPath: "/app/settings/connections",
  achieve: ["Connect your AI app in about a minute.", "Ask it what to do this week, and let it do the work in your code.", "Remove a connection."],
  sections: [
    {
      id: "connect",
      title: "Connect",
      time: "about 1 minute",
      blocks: [
        {
          t: "steps",
          items: [
            { title: "Open Connections", body: "New here? See [what the MCP server can do](/product/mcp). Then go to [Settings → Connections](/app/settings/connections) and pick your AI app under **Your AI**." },
            { title: "Follow its steps", body: "Paste the address **https://prominelle.com/mcp** into the app, or run the command we show." },
            { title: "Press Allow", body: "Prominelle opens in your browser. Sign in if asked, then press **Allow**." },
          ],
        },
      ],
    },
    {
      id: "ask",
      title: "What to ask",
      blocks: [
        {
          t: "list",
          items: [
            "“Use Prominelle: what should I do first this week?”",
            "“Do that move in this repo and show me the diff.”",
            "“Which questions does ChatGPT answer with my rivals?”",
            "“It's published. Mark the move live.”",
          ],
        },
      ],
    },
    {
      id: "common-questions",
      title: "Common questions",
      blocks: [
        {
          t: "qa",
          items: [
            { q: "What can it see?", a: "Your brands, AI answers, sources, recommendations and facts. Nothing from other accounts." },
            { q: "Can it publish or send emails?", a: "No. Through Prominelle it can only read, and mark a move live when you ask." },
            { q: "How do I disconnect it?", a: "Press **Remove** next to it in [Connections](/app/settings/connections). It stops working at once." },
            { q: "My app can't open a browser", a: "Open **Other app, or no browser? Use a key** in Connections, create a key and send it as an Authorization header." },
          ],
        },
      ],
    },
  ],
  seeAlso: ["fix-results", "prompts", "account"],
};
