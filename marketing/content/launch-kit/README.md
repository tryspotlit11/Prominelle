# Spotlit launch kit (16 Nov 2026)

One kit for every launch site in the [launch-site list](../../research/2026-11-13-launch-sites/launch-sites.md). The text is copy-paste ready. Check prices and facts again before Product Hunt.

**Why the text says "AI", not "ChatGPT" (founder, 16 Nov):** a listing's text and images are copies saved on the launch site, and they do not change when the app is deployed. Only the link goes to the live site. More AI assistants and an AI-visibility agent are planned, so the copy says "AI", names ChatGPT as where we start today, and calls the rest "next" or "coming". Never write that a planned feature is live. When a new engine ships, edit each listing that allows edits (log the sites in the tracker).

## Files

- `logo-spotlit-512.png`: the logo (512 × 512).
- `1-does-ai-recommend-you.png`, `2-every-page-ai-trusts.png`, `3-what-to-write-first.png`: product images, 2400 × 1500 (16:10). Real app screens from our own scan of tryspotlit.com, 23 Oct 2026, taken from the launch film's captures.
- Video: `marketing/video/spotlit-launch-video/out/spotlit-launch-16x9-1080p.mp4` (44 s). It shows ChatGPT answers, which is true for today. Upload it to YouTube first if a site asks for a video link.
- Rebuild the images: `node marketing/content/launch-kit/src/render.mjs` (uses the launch-video `node_modules` and the local Chrome).

## Text

**Startup name:** Spotlit

**Tagline (60 characters max):**
- Use: `See if AI recommends your brand, and who it names instead` (57)
- Shorter: `See why AI recommends your competitors` (38)

**Website URL:** `https://tryspotlit.com/?ref=tinylaunch` (change `ref` on each site: `launchingnext`, `uneed`, `peerlist`, `indiehackers`, `saashub`). GA4 shows the visit; sign-ups are not linked to the source yet (P1).

**Description:**

> Your buyers now ask AI "what's the best tool for X?" before they ever search Google. If AI names your competitors and not you, you never hear about the deal you lost.
>
> Spotlit asks AI the questions your buyers ask, using real answers from the real apps, and shows you:
>
> - **Your rank:** how often AI names you, and every brand it names instead
> - **Every source:** the sites and pages it read to build each answer, and the gaps where you're missing
> - **What to fix first:** the buyer questions where one new page helps most, and the page type to write
>
> We start with ChatGPT, the assistant most buyers use today. More AI assistants come next, and then an agent that does the AI-visibility work for you.
>
> We ran it on ourselves first. On 23 Oct 2026, ChatGPT named Spotlit in 1 of 24 answers, last of 14 brands. That's our honest starting point.
>
> Your first scan is free, with no card needed. Weekly tracking is $19/month for the first 100 customers.
>
> Made for founders, marketers and agencies.

**Tags / category (where asked):** Marketing, SEO, Artificial Intelligence, Analytics, SaaS.

**Pricing (where asked):** Freemium. First scan free; Pro $29/month, $19/month founding price for the first 100.
