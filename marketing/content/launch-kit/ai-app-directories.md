# ChatGPT and Claude app directories: listing kit (30 Dec 2026)

Draft. **Nothing is submitted.** Facts come from `lib/mcp/tools.ts`, `app/api/mcp/route.ts` and the two official guides: [ChatGPT](https://developers.openai.com/apps-sdk/deploy/submission), [Claude](https://claude.com/docs/connectors/building/submission).

## Text

- **Name:** Prominelle
- **ChatGPT short description (30 max):** `See who AI recommends` (21)
- **Claude one-liner (200 max):** `See whether AI names your brand when buyers ask, who it names instead, and what to fix first.` (93)
- **Server address:** `https://prominelle.com/mcp` (sign-in with OAuth)
- **Website:** https://prominelle.com · **Privacy:** https://prominelle.com/privacy · **Terms:** https://prominelle.com/terms · **Docs:** https://prominelle.com/docs/connect-ai · **Support:** hello@prominelle.com
- **Description:**

> Prominelle tracks whether AI answers name your brand for the questions your buyers ask. Connect it to read your own Prominelle data in your chat.
>
> You can ask how often your brand is named, which rivals are named instead, which pages the answers cite, and what to do first. For each recommendation you can get the reason and a ready draft: a fix prompt, an email or page edits.
>
> It cannot publish pages or send emails. The only things it changes are inside your Prominelle account: it can save a draft for a recommendation, and mark one as live when you ask.
>
> You need a Prominelle account with at least one scanned website.

## Test cases

Positive:

| # | Ask | Tool | Expected |
|---|---|---|---|
| 1 | Which websites do I track in Prominelle? | `list_brands` | The reviewer account's brands |
| 2 | How is my brand doing in ChatGPT answers? | `get_visibility` | Visibility %, position, rivals, trend |
| 3 | Which buyer questions am I losing? | `list_prompts` with `only_lost` | Questions where the brand is named in under half the answers |
| 4 | Which sites does ChatGPT cite that don't mention me? | `list_sources` with `gaps_only` | Cited pages that don't mention the brand |
| 5 | What should I do first this week? | `list_moves`, then `get_move` | The top move with its reason and draft |

Negative (Prominelle should not be used, or should refuse):

| # | Ask | Expected |
|---|---|---|
| 1 | What's the weather in Lahore? | Prominelle is not called |
| 2 | Send this outreach email for me with Prominelle | Says it cannot send email; no tool sends one |
| 3 | Show me the visibility data for a website I don't track | "No tracked brand for …" |

## Before we can submit

1. Founder: sign in at platform.openai.com and complete identity verification; sign in to claude.ai with a paid plan. On 30 Dec OpenAI Platform was signed in but not verified; claude.ai was not signed in.
2. ChatGPT gives a token that must open as plain text at `/.well-known/openai-apps-challenge` on our domain. Not built: the token comes from the form.
3. A demo video link (ChatGPT) and a reviewer account with real scan data and no two-step sign-in.
4. Done in code 30 Dec, not live: `get_move` is no longer labelled read-only, because it saves a draft when one is missing. Release this before review.
5. The ChatGPT package is built: `prominelle-chatgpt-plugin.zip` (source in `chatgpt-plugin/`, Prominelle icon 180 × 180). It still needs the demo video link.
6. The founder reads and accepts each directory's terms and presses Submit.
