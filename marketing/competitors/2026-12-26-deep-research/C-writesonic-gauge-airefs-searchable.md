# Competitor research C (26 Dec 2026): Writesonic, Gauge, Airefs, Searchable

## 1. Writesonic (writesonic.com) - AI search / GEO suite

Price (pricing page, annual billing): Essentials $79/mo (50 prompts, pick 3 of ChatGPT/Gemini/AIO/Perplexity etc, daily, 1 project 1 country, Top 10 ranked actions every 2 weeks, 5 SEO audits); Pro $199 (150 prompts, Top 25 weekly); Scale $399 (350 prompts, Top 50 weekly, shopping, ads in AI, fact-check, social); Enterprise custom (13 AI platforms). 7-day free trial. +50 prompts $85/mo. Ask Sonic chat assistant with credits.

Loop: Track -> Prioritize -> Act -> Measure -> Repeat. "Action Center": table of actions in 3 groups: (a) Get external mentions (high-authority third-party sites; UGC and community), (b) Boost content visibility (create content inspired by competitors winning citations; refresh existing content), (c) Fix technical issues (broken/non-indexable pages; robots blocking bots). Each row: Effort bars, Impact High/Medium, Action items count, "Address now". Header: Unresolved / In progress / Resolved counts, next run timer. Sidebar also has "Playbooks" (new), Page Tracker (before/after per fixed page), Prompt Explorer (volume), Brand Explorer.
ICE score (impact, confidence, effort) used to rank.

Content production:
- Content Agent: LinkedIn post, X thread, sales email, ad copy, newsletter, whitepaper, custom format; 6 steps: load brand voice/author profile -> detect format -> research facts -> expert writer -> second reviewer -> polish strips AI tells, brand voice score /100 -> "Publish to". 3 speeds Fast/Standard/Premium.
- Article Writer for new topics; refresh pages with 15+ GEO levers (FAQs, freshness, comparison tables, self-contained passages, expert quotes) "one click pushes to CMS".
- Reddit/UGC: threads shown with "2 competitors mentioned, you 0x -> Draft reply"; guidelines + contribution tracking (claimed on page).
- YouTube: only found as a mention source; no script/video production seen. TikTok: not seen.
- Technical: robots.txt diff with "Apply" auto-fix; AI bot analytics; 404/500 to bots.

Publish/integrations: WordPress, Sanity, Contentful, Contentstack, Drupal (read+publish); Vercel/CDNs (Cloudflare, Fastly, CloudFront, Akamai); GSC, GA4, Ahrefs, Looker; LinkedIn and YouTube (read+publish); MCP for ChatGPT/Claude/Codex (read-only); REST API + webhooks; Chrome extension.

Outreach: "Outreach Agent": finds authors of cited third-party pages -> drafts personal email -> marketer approves (one or bulk) -> sends -> tracks replies. Also advises (talk) paid advertorials (says AI ignores "sponsored" tag), digital PR, affiliate, syndication, updating Wikipedia/G2/Capterra facts. Affiliate program of their own.

Proof:
- Vendor: own leads from AI 2.5% -> 11% (3 months) -> ~18-19%; client 9-DR site 0% -> 4% visibility in 2.5-3 weeks (talk). Blog: emailed ~15 article owners, "4 of 5" replied positively, 4 new mentions -> 1000+ new AI answers naming them (their own brand, a known GEO brand; do not generalise reply rate).
- Vendor study, 2,007 brands: lift in chance to be named when a source mentions you: YouTube 3.19x, Reddit 3.17x, Gartner 3.15x, G2/Capterra 2.40x, Amazon 1.46x, Wikipedia 1.42x, own site 1.30x. Correlation only, no LinkedIn/X figure.
- Vendor study: 44% of cited pages vanish after one appearance (23M citations); engines share <25% of sources (161k prompts).
- Customer quotes: Maestra "multiple six-figure deals from AI leads in 60 days" (vendor-hosted). "2,100+ reviews" badge.

Playbook from their Brighton SEO talk (youtube.com/watch?v=QB_o2afcmMg, transcript read):
1. Pick 20 prompts, 3 AIs, incognito, record every Monday (manual start).
2. Citation gaps: pages cited for many prompts that name rivals not you; get added once -> many answers. Offer data/free tool in exchange.
3. Paid advertorials, digital PR, affiliate, syndication.
4. Fix old positioning on Wikipedia, G2, Capterra.
5. Cluster cited pages by intent, write one better page.
6. 4 formats: listicle, A vs B, A vs B vs C, competitor review; product pages cited 3x more (their data).
7. Answer first, brand name in first 100 words, tables, key takeaways, good meta tags, fresh dates, "updated Month" in title.
8. Do not block AI bots; less JavaScript; fix 404/500 bots hit.

Complaints (secondary review sites, not verified on G2/Trustpilot myself): billing after cancel, refunds denied, credits don't roll over, cluttered UI, bugs, weak support. A rival (Rankability) says 63% of 1-star Trustpilot reviews are about billing.

Weak: expensive for real action ($199+ for weekly actions; only Top 10 every 2 weeks at $79), huge/cluttered suite, shopping/ads features irrelevant to small SaaS; outreach reply rates unproven.

Screenshot saved: marketing/competitors/screenshots/writesonic/2026-12-26-action-center-ranked-tasks.jpg
URLs: writesonic.com/pricing ; /ai-visibility-action-center ; /ai-content-agent ; /integrations ; /blog/winning-ai-answers-without-new-content ; /blog/sources-ai-models-cite-brand-visibility ; martechedge.com/news/writesonic-adds-source-tracking-and-outreach-agent-to-its-ai-search-visibility-platform


## 2. Gauge (withgauge.com) - "Agent-Led Growth" platform (AEO + coding-agent testing)

Price: Gauge Chat Growth $599/mo (600 prompts daily on ChatGPT, Google AI Mode, Bing; 18 publish-ready articles/mo; 3 seats; GA4+GSC+DataForSEO; Email+Slack). Enterprise custom (AIO, Gemini, Perplexity, sentiment, exports; Claude/Grok only with your own API key). Gauge Agents has a free plan (500 credits + 100 weekly) and a free open-source local command-line tool; homepage shows a copy-paste setup prompt for coding agents [passage omitted]. Managed services (they open pull requests, fix docs/SDK) custom.

Channels/content:
- Content engine: find gaps -> brief from cited-page research -> draft -> grade against AI rubric -> you review/approve -> publish -> track citations. Formats tagged in a content calendar (listicle, freeform, how-to).
- Action Center (docs): items land in Triage with why + prompts/pages; Accept (to board) or Dismiss; projected impact (estimate); assignee + due date; brief->outline->article; mark Completed; Gauge auto-evaluates content actions after 14+ days with before/after evidence.
- Library: sitemap view of own pages with GSC clicks, GA4 AI visits, citation rate, AI-bot requests; "Open" to refresh in editor.
- Reddit page: subreddits and thread URLs cited, citation rate + trend, brands mentioned in thread, coverage gaps (rival in, you out). YouTube page: cited videos/channels with views, subscribers, gap filter. Citations page: URL/domain table, owned/competitor/channel/organic tags, brand-coverage filters, weighted "brand mention share".
- Also ChatGPT Ads/ads monitoring, search fanouts, sentiment, Ask Gauge agent with memory, skills, scheduled prompts to Slack/email. MCP + Slack.
- Coding-agent evals (is your product picked and can an agent onboard?) - dev-tool only.

Publish: Webflow, Framer, Sanity, GitHub (no WordPress/Ghost/Shopify).

Outreach / third parties: no built-in email outreach seen in product pages/docs. Shows where to be present (Reddit, YouTube, sources); "channel partner" tag on domains.

Proof (vendor-published case studies; named customers but not independent): PostHog LLM traffic 41x over 23 months, 7.4x YoY, in 43% of tracked answers; most cited domain. Braintrust 2.5% -> 45% answers, "18x" in 6 months. Vellum 1.4% -> 40.3% in 7 months. LedgerUp 1% -> 17% in <4 weeks (a content piece every day). Sanctum 16.7% -> 47.5% in 6 months. Standard Metrics 9.4% -> 23.8% in 2 weeks. PostHog idea: onboarding question asks users who came from AI which prompt they used; 6,814 real prompts in 3 months, fed into tracking.

Video (youtube.com/watch?v=3tvDaCOAuUo, transcript read): a narrated, AI-sounding "review" with no first-hand results. Useful points: separate branded vs non-branded prompts; keep the prompt set stable; keep a control group of pages you did not change; "mention != citation != visit".

Complaints: almost no independent reviews (Trustpilot shows none; G2 text not readable). Aggregators: expensive, limited customisation, only self-serve tier $599.
Weak: price; no email outreach; few CMS; developer-tool focus on homepage now; Reddit/YouTube are view-only insights (no drafting seen).

Screenshots: screenshots/gauge/2026-12-26-citation-table-and-visibility-chart.jpg, 2026-12-26-action-center-triage-docs.jpg
URLs: withgauge.com/pricing/ ; /aeo/ ; /features/content-engine/ ; /blog/how-posthog-uses-gauge-to-win-aeo/ ; docs.withgauge.com/navigating/action-center , /library , /reddit , /youtube , /citations

## 3. Airefs (getairefs.com) - closest to Spotlit; now sells to agencies and brands

Price: app $49/mo yearly ($588), unlimited clients/prompts/reports, 5,000 AI answers/mo, +$8 per 1,000; refresh daily/3/7 days; 7-day trial. Docs still say "starts at $24/mo" (Capterra: Lite $24 with 3 Reddit keywords, Pro $49) - conflicting. Services: Done-for-you $349 (Starter: strategist, 8 articles/mo human reviewed, audit) / $599 (Advanced: + 4-8 placement offers/mo, top social threads AI cites first month). Brand mentions $299 (4-8 offers/mo) / $499 (8-16); publisher fee extra $100-500 each, paid only when live; client approves every publisher before outreach.
Engines: ChatGPT, Google AI Overviews, Gemini, Copilot.

App nav (docs): Overview, Prompts, Competitors, Sources | OPPORTUNITIES: Articles, Discussions, Backlinks | MONITORING: Reddit Alerts | AI SEARCH FUNNEL: Impressions (AI crawler visits), Clicks (AI visits).

Workflows:
- Articles: backlog of gaps from 5 sources (prompt data, SEO keywords, best practices, competitor content, manual); each row = source badge + citation counts + title + type (Listicle/Guide/Comparison/How-to); up to 5 auto-scheduled; AI writes; publish via WordPress or publishing webhook/API.
- Discussions: cited Reddit threads, LinkedIn posts, Medium, Quora + new Reddit alerts; "High priority" top 5; badges Reddit alert / Cited N times by AI / who is mentioned / Draft ready; competitor-in-you-out flagged; "Draft AI reply" -> edit -> copy -> post yourself -> mark done. Sample draft discloses affiliation ("I work at ..."). Says results can show in days.
- Reddit Alerts: keywords (brand, rivals, category), suggested keywords, daily email digest.
- Backlinks: article domains AI cites (min 20 citations, seen in last 30 days, excludes big media, competitors, yourself), ranked by citations; click -> pre-filled email naming the cited articles; choose offer: Paid placement / Link exchange / Either; "Find contact" opens a ChatGPT search; Copy, send from own inbox (no auto send); mark Emailed or Dismiss -> Archive.
- Their playbook: 25-50 prompts per market (buyer "best X/alternative to" + industry questions); read sources; beat outdated top article; structured comparisons; placements; join threads; reply early.
YouTube/TikTok/X content: not offered. 

Proof (all vendor-published): Genlook 0 -> #1 in ChatGPT in 2 months, ~50% share of voice, 30% of signups from ChatGPT (2x Google) using comparison articles + Reddit replies + alerts (no backlinks). Vero (marketing automation) leads +100% Q1->Q2, AI recommend 0 -> ~10%; used content, community, and SPONSORED listings in roundups (LinkPricePro, Content Mavericks, Gitnux). Growth Division 15% -> 39% mention share. Nashi 75% leads from organic. 4.9/5 G2 claimed on own site (not verified). Airefs says ~20% of own signups from ChatGPT.
Complaints/reviews: no independent reviews found; only videos by rivals/affiliates (a RadarKit-affiliate review; not read).
Weak: email sending manual, no reply tracking; paid placements cost extra; homepage now agency-first; no YouTube/video.

Screenshots: screenshots/airefs/2026-12-26-discussions-priority-queue.jpg, -reddit-reply-draft-with-disclosure.jpg, -outreach-offer-types-email-draft.jpg
URLs: getairefs.com/pricing/ ; /services/brand-mentions/ ; /services/done-for-you/ ; /docs/discussions/ ; /docs/backlinks/ ; /docs/win-ai-search/ ; /blog/how-genlook-became-the-most-recommended-brand-in-ai-search/ ; /blog/how-vero-doubled-inbound-leads-in-ai-search/

## 4. Searchable (searchable.com) - agent-first AI visibility platform

Price (/pricing): Pro $125/mo (100 prompts per model, 3 models ChatGPT+AIO+Perplexity, 9,000 answers, 1 project, 20 articles, 200 audits); Scale $400 (500 prompts, 80 articles, 10 projects); Enterprise $999+ (1,250 prompts, 200 articles, dedicated AEO specialist); custom. Unlimited seats. Extra models paid add-ons. 14-day trial. 

Nav (from product video): Dashboard = Analytics (AEO Insights: Visibility, Mentions/Citations, Sources, Sentiment, Topics, Query fanout, Location; Shopping, LLM Analytics, Ads, Traffic, Reports), Prompts (Your Prompts, Prompt Research), Actions (Content, Opportunities), On Page (Site Health, Issues), Knowledge Base. Toggle to Agent mode (chat, Skills, scheduled tasks; daily briefing with one thing to do today). Onboarding: 6-step checklist card in sidebar (watch video, review scores, fill knowledge base, ask agent, connect GSC, invite). Cmd+K search, Cmd+J agent.

Workflows:
- Opportunities: list ranked by impact, refreshed nightly, categories Setup / On Page (Brand facts, Missing visibility, Topic gap, Sentiment, Competitor gap, Content gap, Freshness...) / Off Page (PR). Each card: tag, priority, evidence sentence, Done / Decline. Off-page: shows publications citing competitors, who to contact, what to pitch, drafts the outreach email (per their video; panel not seen on screen).
- Content: Write / Plan / Optimize modes; Article, Blog, Product release, LinkedIn post, YouTube description; chat beside doc, approve plan, undo/rewind; AI Readiness score /100 + "Fix issues with AI"; meta, slug, FAQ, schema, internal links. Statuses Draft/In review/Staged/Published; per-piece clicks and impressions.
- Publish: WordPress or Webflow as draft after field mapping; Markdown/HTML/copy as prompt for Cursor/Claude Code; link live URL to track clicks. Integrations GSC, GA4, Bing, MCP (Claude Code, Cursor), Slack/Teams, API; server-log connectors.
- No Reddit/TikTok/X drafting seen.
Growth: referral program (friend 30% off 6 months, referrer 20% of payments); free "100 buyer questions on ChatGPT" report popup (lead magnet); "Searchable Wrapped 2026".
Proof: customer quotes (Wagada +90% AI visibility for a travel client in 6 months; 303 GBP1M+ agency pipeline; Blackbird 170 hours saved) - vendor page; mostly agency/time-saved outcomes. G2 4.7/5 from 142 (shown on own site). Trustpilot 3.5/5, 18 reviews: praise = easy, clear priorities, fixes; complaints = buggy editor, price (>$100), slow support, charged after cancel. Their video claims <5% of citations in unbranded answers go to the brand's own site (vendor data).
Video: youtube.com/watch?v=k6fr8s3E1GY (official tour, transcript read).
Screenshots: screenshots/searchable/2026-12-26-opportunities-list-done-decline.jpg, -editor-ai-readiness-score.jpg, -free-report-popup-lead-magnet.jpg
URLs: searchable.com/pricing ; /customers ; docs.searchable.com/using-searchable/content-generation , /recipes/citation-gap , /getting-started/understanding-dashboard , /getting-started/referral-program ; ca.trustpilot.com/review/searchable.com
