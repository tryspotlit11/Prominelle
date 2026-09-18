# ReachRadar LinkedIn research brief — 16 September 2026

Run time: 16 September 2026, approximately 01:42 PKT (15 September 20:42 UTC). Founder profile is the intended voice. This is research and one draft for review, not a publishing instruction.

## Context and product claim boundary

Read the full [agreed LinkedIn strategy](../2026-09-13-linkedin-growth-strategy.md) and the [10 September posting plan](../2026-09-10-organic-posting/reachradar-posting-plan.md). No earlier `daily-linkedin` brief existed. The strategy already proposed broad measurement layers, Google AI-search reporting, and LinkedIn citations; today's selected angle gives a more specific agency decision instead of repeating those posts.

Current product evidence checked: `app/research/page.tsx` calls the repeat-study pipeline Tavily search → Gemini answer generation, with 3–5 repeated runs per question and explicit pipeline-specific limitations. `lib/scan-engine.ts` calls Tavily search and Gemini answer generation and collects source URLs, citations, and brand mentions. `app/about/page.tsx` describes cited URLs, domains, and brand appearances but its copy says Gemini with Google Search grounding, which conflicts with the implementation and research page. Use the narrower implementation-backed language in the draft. ReachRadar does not directly measure ChatGPT, Claude, Perplexity, Copilot, Grok, Google AI Mode, site referrals, or customers through those scans.

## Free public research and observations

The target window was roughly the last 6–24 hours, extending to 72 hours for context. Public web search and source pages were checked on this run. Search indexing and LinkedIn guest pages did not provide a complete recent-post scan. A displayed relative post age may reflect crawl time; where a LinkedIn post's activity ID is available, its timestamp can be estimated from the ID, but this is an inference, not an official date field. No repeated engagement snapshots were available, so momentum is unknown.

| Topic / direct source | Date and observed discussion | Evidence and caveat |
|---|---|---|
| [Two GEO experiments — Zeeshan Yaseen, Search Engine Land](https://searchengineland.com/geo-experiments-challenge-conventional-ai-visibility-advice-488342) | Original first-person case-study article published 14 Sep 2026, roughly 1–2 days before this run. [Paul Lovell's independent editorial response](https://alwaysevolvingseo.com/geo-experiments-third-party-citations) dated 15 Sep. No verified LinkedIn posts discussing this exact article were found. | Two campaigns, 15 commercial-intent queries each, manually checked in different niches. In the 30-day second case, the most-cited Indie Hackers source did not increase referrals, while the less-cited TechBullion source increased sessions from one to 64. The author says the most-cited and most-clicked sources differed. The cases are small and observational, without a controlled causal design; platform behavior, personalisation, category, and time may differ. Do not generalize a universal placement rule or promise traffic. |
| [OpenAI Data agent announcement](https://openai.com/index/put-data-to-work/) | Primary announcement 10 Sep 2026. Independent public posts: [Mundo IA](https://es.linkedin.com/posts/descubremundoia_openai-lanz%C3%B3-data-agent-dentro-de-chatgpt-activity-7504991083752218625-imq0) (activity ID implies 13 Sep 19:55 UTC; ~49 hours old), [OnlineMarketing.de](https://de.linkedin.com/posts/onlinemarketing-de_neuer-data-agent-in-chatgpt-work-onlinemarketingde-activity-7504093197736804352-uz1I) (~11 Sep by activity ID; ~4 days), and [Alexandre Messina](https://pt.linkedin.com/posts/a-messina_a-openai-agora-conecta-o-chatgpt-direto-no-activity-7503896206348275712-a2Oq) (~10 Sep by activity ID; ~5 days). Public comments on the latter two ask about metric definitions, contradictory data, permissions, and data ownership. | OpenAI says the agent connects to approved company data and semantic/business definitions and can build dashboards. It does not establish accuracy in any company's deployment. This is independently discussed, but the launch itself is nearly a week old and the ReachRadar link is a parallel source-verification lesson, not an integration. Guest pages omit reliable complete reactions/comments totals; no rate of engagement growth is established. Reposts of OpenAI's caption were excluded as independent perspectives. |
| [Google generative AI performance reports](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports) | Original 3 Jun 2026, global-rollout note 31 Aug. | Already in the 10 Sep posting plan and 13 Sep strategy; reject today as a repeated news angle. It reports impressions/URLs in Google features, not visits or other assistants' brand recommendations. |

Apify inspection: the connected Store search found `harvestapi/linkedin-post-search`, which genuinely searches recent public posts and can collect comments. Its [Store page](https://apify.com/harvestapi/linkedin-post-search), full input schema, and FREE-tier event pricing were read: `searchQueries`, per-query `maxPosts`, `postedLimit` (`24h` supported), date sorting, optional reactions/comments; actor start $0.00005, post $0.002, comments/reactions $0.002 each, and zero-result query $0.001. Profile-search-only Actors were excluded. Remaining included free credits and account charge state could not be verified through the available connector, and saved account tasks were not inspectable here. Therefore no Actor was run. Actual Apify charge and reservation this run: $0.00; run IDs: none. The local ledger is in the automation directory. LinkedIn-data coverage gap: no complete platform scan or reliable current engagement trajectory.

## Deduplicated shortlist and editorial ranking

Scores below are editorial judgments from 0–5 (freshness, verified discussion, reader relevance, practical utility, original ReachRadar contribution, truthfulness). They are not LinkedIn ranking weights. “Discussion” refers to evidence of independent public posts or commentary, not measured virality.

| Rank | Candidate and formula | F / D / R / U / O / T | Decision |
|---|---|---|---|
| 1 | New GEO case study → an agency should choose placements by buyer relevance and business evidence, not citations alone → most-cited page versus fewer-cited page with more referrals → inspect source URLs and mentions with ReachRadar, then check site analytics. | 4 / 1 / 5 / 5 / 5 / 5 | Recommend as a practical, source-led post. The underlying study is fresh; LinkedIn trend status unverified. |
| 2 | OpenAI Data agent → business dashboards need agreed metric definitions → “conversion” calculated differently by two teams is an illustrative risk, not a reported customer case → ReachRadar similarly requires source/method labels for any scan. | 2 / 3 / 4 / 4 / 3 / 5 | Hold. Real independent discussion, but older launch and weaker ReachRadar connection; avoid recapping generic agent news. |

## Recommended LinkedIn draft — ready for review

Intended reader: small SEO/content agency explaining an AI visibility recommendation to a client.

Selected angle: **Before recommending a third-party placement, separate citation frequency from buyer relevance and visits.** The post teaches a decision process rather than claiming the experiment is a universal GEO rule.

Natural hook options:

1. “The most-cited page wasn't the best traffic source.” (recommended)
2. “Before recommending an AI-search placement, check more than citations.”
3. “A citation can be useful even when referral traffic stays flat.”

Caption (about 145 words; founder voice; shorter LinkedIn version):

> The most-cited page wasn't the best traffic source.
>
> A new GEO case study tracked cited pages and referral traffic for one agency. Its most-cited third-party page showed no referral lift. A page with fewer citations sent more visits.
>
> That's one project, not a rule for every category. But it gives agencies a better question before recommending a placement:
>
> Will this cited page help the right buyer find and understand the brand?
>
> A quick check for one real buyer question:
> • Note the pages cited in the answer.
> • Check whether they describe the brand accurately.
> • Compare referrals and leads where those numbers are available.
>
> I'm building ReachRadar to help inspect cited URLs and brand mentions in its source-based scans. Visits and customers need separate site analytics.
>
> What would you check before calling a cited source valuable for a client?
>
> Source: https://searchengineland.com/geo-experiments-challenge-conventional-ai-visibility-advice-488342
>
> #AISearch #GEO #MarketingMeasurement

Evidence and caveats behind the caption: the first-person article gives the reported citation/referral contrast, from one manually monitored 30-day agency case. It does not prove a citation caused a visit, a placement caused an answer change, or which site is best in another category. The illustrative buyer question is clearly hypothetical. The draft does not report a ReachRadar product result or imply its scan captures referral or lead data. One useful next step: choose a real buyer comparison question and make a short cited-source list, then cross-check relevant visits/leads with analytics if available.

Format: **text only**. The idea is one decision and a short source-check list; it does not need a carousel or a fabricated screenshot. Desktop layout: use the first line as the hook, keep short paragraphs and three plain bullets, and leave the source link and hashtags after the teaching. Avoid decorative Unicode headings or a large block of uninterrupted text. Visual instructions: no visual asset is required. If a real anonymized source list is later available, it could support a separate example post with date, pipeline label, private data removed, and alt text such as “Dated ReachRadar source list showing cited URLs for one category question; no traffic or customer data shown.” That asset is not a prerequisite for this draft. Ready for review now; review the founder's wording and cited article before any later posting decision.

No analytics were available for earlier posts. Relevant follower growth, profile visits, substantive comments, tagged website visits, completed scans, and customers remain unknown; no 48-hour or seven-day comparison was possible.
