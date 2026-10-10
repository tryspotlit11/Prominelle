# Apify X and LinkedIn research refresh — 22 September 2026

This is a working note for the ReachRadar social workflow. It records discovery evidence and limitations; it does not claim that a topic or draft will go viral.

## Working access path

- Apify MCP OAuth is connected on this laptop. Because the MCP tools were not exposed inside the active Codex task, the same saved OAuth authorization is used through Apify's official REST API.
- The local helper is `C:\Users\HP\.codex\apify-reachradar.ps1`. It reads only the saved Apify credential, refreshes an expired OAuth access token, restricts requests to `https://api.apify.com/v2/`, and never stores an API token in this repository.
- X Actor: `kaitoeasyapi/twitter-x-data-tweet-scraper-pay-per-result-cheapest` (`CJdippxWmn9uRfooo`).
- LinkedIn Actor: `harvestapi/linkedin-post-search` (`buIWk2uOUzTmcLsuB`). The older saved ReachRadar LinkedIn task searches profiles, not posts, so it is unsuitable for topic discovery.
- Each run uses an Apify `maxTotalChargeUsd` cap. Raw inputs, run metadata, and datasets are saved in this folder.

## Runs and cost

| Platform | Window/query mode | Raw rows | Unique posts | Actual Actor cost |
|---|---:|---:|---:|---:|
| X refresh | roughly previous 48 hours, Latest | 160 | 152 | $0.03000 |
| LinkedIn refresh | previous 24 hours, newest first | 60 | 55 | $0.12005 |

The initial September 20 discovery and September 22 refresh cost **$0.34335 total** in Actor usage. The work stayed below the announced $1 aggregate maximum and inside the account's included monthly credit. Dataset-read charges can add a very small platform charge.

## What the platform data actually supports

### Strongest timely angle: Google made AI visibility measurable, but only partly

Fresh X and LinkedIn posts are discussing Google's generative-AI reporting in Search Console. The best relevant X result in the refresh was [Alex Groberman's post](https://x.com/alexgroberman/status/2102067116509913395), captured at 5,602 views, 31 likes, 23 reposts, and 4 replies. On LinkedIn, [Hardeep Chawla's fresh weekly update](https://www.linkedin.com/posts/hardeep-chawla_aisearch-googleseo-activity-7507883815130882048-mnEu) led with the global report rollout and had 8 reactions and 3 shares in the early snapshot. These are signs of current discussion, not proof of platform-wide trend velocity.

The underlying fact is confirmed by [Google's Search Console documentation](https://support.google.com/webmasters/answer/16984139?hl=en): the report was rolled out worldwide by August 31, 2026; it reports impressions in AI Overviews and AI Mode; and it groups data by page, country, date, or device. The documented dimensions do not include the user's query. It also does not measure ChatGPT, Claude, or Perplexity.

This creates a useful ReachRadar lesson: an AI impression, a brand recommendation, and a cited source are three different observations. The product can honestly contribute a dated, web-grounded question-and-source snapshot. It should not be described as direct measurement of every answer engine.

### Secondary angle: AI visibility is moving from dashboards toward agentic marketing work

The September 20 LinkedIn scan found [James Cadwallader's Profound announcement](https://www.linkedin.com/posts/jsca_profound-has-raised-a-180m-series-d-at-a-activity-7505662245876723713-HoUC) at 3,932 reactions, 2,470 comments, and 395 shares. Profound's [official announcement](https://www.tryprofound.com/blog/series-d) confirms a $180M Series D at a $1.8B valuation and the launch of AI Marketer/Context Manager. This is strong category attention, but the claims about customer results and future marketing workflows come from Profound itself.

Fresh X posts also discussed automated AI-search evaluation, creator programs for AI visibility, and AI agents editing websites. The posts were mainly vendor or consultant claims. They support the broader conversation but do not independently validate their performance numbers.

### Noise rejected

- Repeated JEV cost-saving posts appeared across accounts with overlapping language. Treat them as a promotional cluster, not independent confirmation.
- Self-reported mention-rate gains and conversion claims lack public underlying data.
- Crypto promotions, unrelated AI-agent posts, generic GEO explainers, and high-engagement sensational claims were excluded.
- One search snapshot cannot prove a topic is rising. Repeated comparable snapshots are required for velocity.

## Recommended post direction

Use the Google Search Console reporting gap now. It is timely on both platforms, verified by a primary source, useful to agencies, and naturally connected to ReachRadar's evidence-first position.

### X draft

Google's AI report is now worldwide. Useful—but an impression is not a recommendation.

It shows when your pages appear in AI Overviews/AI Mode. It doesn't show the buyer's question or what ChatGPT/Claude said.

Track 3 layers:
1) impressions
2) brand mentions
3) citations

Supporting image: [premium ReachRadar X visual](reachradar-ai-visibility-x-premium.png). It uses the real ReachRadar mark and makes the three measurement layers readable in the feed. The image is intended to improve stopping power; no reach or virality outcome is claimed.

### LinkedIn draft

Google has rolled out its generative AI performance report worldwide.

That is useful progress. It shows when pages from your site appear in AI Overviews and AI Mode, broken down by page, country, date, and device.

But an AI impression is not the same as a recommendation.

The report still cannot answer three questions an agency client will ask:

1. What did the buyer ask?
2. Was the brand actually recommended, or was one page only shown as a source?
3. Did the same answer appear in ChatGPT, Claude, or Perplexity?

So I would track three separate layers:

- AI impressions in owned analytics
- brand mentions for a fixed set of buyer questions
- the exact sources cited in each answer

This is the measurement gap we are exploring with ReachRadar: keep the question, answer, source, engine, and date together so a visibility claim can be checked later.

What does your current AI visibility report measure—and what does it leave unknown?

## Next repeatable run

Run X every day with a rolling 24–48 hour window and LinkedIn with `postedLimit: "24h"`. Keep stable core queries for comparison, add one event-specific query when a verified story appears, deduplicate by platform post ID, and record engagement at a consistent age. Publish only after checking the underlying claim against a primary source.
