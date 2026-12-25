# AIclicks study + what we copy (23 Dec 2026)

**Status:** Claude proposal, Open (founder decides). Nothing here is built. Replaces the order in section 4a of [simple product shape](2026-12-23-simple-product-shape.md).
**Founder direction (23 Dec):** loved AIclicks' [setup video](https://www.youtube.com/watch?v=UrUmS_CJQuc): easy setup and use, only a few content types, Recommendations in tabs (write / get listed / join conversations), and AI Traffic per AI. Small changes to Track and Improve are fine; no full redesign.
**Watched in the browser:** that video (full transcript + screens), [3 Actions](https://www.youtube.com/watch?v=kvQ3Mc-y3nM), [Reddit](https://www.youtube.com/watch?v=K6xBv_h3GBs), [Top 5 in 90 days](https://www.youtube.com/watch?v=QTorh2RXX28) (first part), Peec [new Actions](https://www.youtube.com/watch?v=E42L3otArx4), Otterly [recommendations](https://www.youtube.com/watch?v=DsmTan622ec), a [Visby first look](https://www.youtube.com/watch?v=HXbvp-ZwhZ8) (AppSumo affiliate). Screens: [screenshots/aiclicks](screenshots/aiclicks/). Not used: a live AIclicks account.

## How AIclicks works

- **Setup:** brand, website, country → suggested prompts → suggested competitors → connect Google Analytics. First data after 24–48 h.
- **AI Traffic:** read-only [Google Analytics connection](https://docs.aiclicks.io/integrations). No script of its own. Shows users, sessions, page views, key events; one card per AI; line graph per AI; top pages, countries, conversions per AI. Pro plan ($189) and up. The screen itself warns that clicks are only a small part of AI's effect.
- **Recommendations:** tabs Create Content · Get Mentioned · Engage, each a ranked list with counts and Mark as Done. All three come from the pages AI cites. Newer docs add an [Action Plan board](https://docs.aiclicks.io/action-plan).
- **Engage:** thread list on the left (upvotes, comments, open/archived, times cited), thread and reply box on the right, "Generate reply", "Copy and open post", "Mark done". They do not post for you.
- **Content:** blog post, comparison, listicle, how-to.

**Proof:** Tinggly (AI visits 459 → 4,281 a month in 7 months) and ConnectPay (2.5% → 19.6% visibility in 3 months). Vendor-reported, and agency work, not self-serve. Tinggly's work included site changes, links and 110+ Reddit threads.

**Do not copy:** their video suggests you may "pretend the user" on Reddit; paid placements ($250–750 each); 50-row lists. In the video, "Get Mentioned" ranks google.com/search first and a rival's own site (otterly.ai) third. Our rules already drop rival sites.

## Same pattern in tools with happy customers

Visby: tasks with objective, why, what to do, done-when, then **Validate**. Peec: actions grouped by goal, each with why + evidence + steps. Otterly: Suggested → To-do. All agree: a short ranked list, the reason, one next step, then a check.

## AI Traffic facts

- [Google Search Console API](https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms) (9 Dec 2026, read directly): `scope: generativeAi` returns clicks, impressions and CTR from AI Overviews, AI Mode and Discover AI, by page, country, device, date, from 18 May 2026. No queries. `lib/gsc.ts` already has the connection and scope; the new field is untested.
- GA4 has an AI Assistant channel; Google counts AI Overviews and AI Mode as Organic Search ([definitions](https://support.google.com/analytics/answer/9756891)).
- Many AI clicks arrive with no source. In [one 24-click test](https://searchenginejournal.com/the-tracking-gaps-and-pitfalls-of-geo-ga4-missed-18-of-24-clicks-from-ai-assistants/599199) GA4 filed 18 as Direct. Always show "at least".
- GA4 needs a new Google permission. Unverified apps are [capped at 100 users](https://support.google.com/cloud/answer/13463817) for sensitive scopes; check in Cloud Console whether `analytics.readonly` is one.
- AI bots reading the site are a different number and need server logs. Later.

## Plan

**Track:** all pages stay. Add one page, **AI traffic**: total visits, one card per AI, a line per AI, top pages, sign-ups. Google AI clicks from Search Console in their own card.

**Improve:** "This week" becomes **Recommendations**: the 3 best on top, then tabs **Write content · Get listed · Join conversations · Fix AI's mistakes**, each with a count. The Get listed and Facts pages become tabs, so the Improve menu goes from 7 to 5: Recommendations, Content, Site check, Ask AI, Results.

- **Join conversations:** AIclicks' two-column screen, Reddit and LinkedIn only, plus what they lack: disclosure in the reply, a community-rules warning, and a check that AI still reads the thread and now names you.
- **Write content:** show 4 types (article/guide, best-of list, comparison, alternatives); the rest under More. LinkedIn article is a type here.
- **Every task:** why → finished draft → one button → automatic check.

**Setup:** website → confirm one prefilled page → first answers → connect Google (skippable).

**Order:** 1) join the two "3 AIs + countries" builds, fix known errors; 2) Recommendations page with tabs, from all 3 AIs; 3) AI traffic (Search Console first, then GA4); 4) Join conversations; 5) setup; then test on Spotlit.
