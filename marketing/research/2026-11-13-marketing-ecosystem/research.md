# Marketing ecosystem review: research (13 Nov 2026)

Working note for future tabs. The founder got the answer in chat. Labels: **E** = evidence with a source, **I** = inference. Vendor studies are marked. All pages were checked on 13 Nov 2026 unless dated. Earlier round: [26 Oct research](../2026-10-26-marketing-system/research-and-plan.md).

## 1. Can a brand reach 95–100% AI visibility?

- **E:** Leaders are far below that. In "best AI visibility tool" answers Profound is named in 61.7% (AuthorityTech, May–Oct 2026). In a broad B2B space the top brands reached about 30–40%; one narrow category reached 97% (SparkToro/Gumshoe, 28 Jan 2026, 2,961 responses). https://sparktoro.com/blog/new-research-ais-are-highly-inconsistent-when-recommending-brands-or-products-marketers-should-take-care-when-tracking-ai-visibility/
- **E:** The median company is named in 16% of relevant answers (Webflow, 2,000 sites). https://webflow.com/blog/aeo-maturity-index
- **E:** The same prompt gives the same brand list less than 1 time in 100, so one scan is a noisy reading.
- **E:** "Visibility %" differs by tool: the same answers gave 50% or 83.3% depending on the denominator (AuthorityTech audit of nine tools, 10 Sep 2026). https://authoritytech.io/blog/ai-visibility-scores-not-comparable-platform-methodology-audit
- **I, targets** ("named in X of N answers" on a fixed prompt set, repeated runs):

| Prompt tier | 30 days | 90 days | 180 days |
|---|---|---|---|
| Branded ("Spotlit", "Spotlit vs X") | 80%+ | 90%+ | 95–100% |
| 8–10 long-tail prompts | 10–20% | 25–40% | 50%+ on a few |
| Head ("best AI visibility tool") | 0–5% | 5–10% | 10–20% |

## 2. How fast can a new brand get named?

- **E:** Semrush, 81 new pages on its own strong domain: ChatGPT cited 8 on day 1 and 34 (42%) by day 30. https://www.semrush.com/blog/how-fast-do-ai-search-platforms-cite-new-content/
- **E:** A fake deodorant brand (3-page site + one Substack post) was cited after about 3 weeks, in 4 of 4 matching queries and 0 of 13 reworded ones. https://www.teclan.com/fake-brand-chatgpt-ai-search-geo/
- **E (vendor):** Otterly's fictional "Agency X": 16 free outside mentions gave 12% coverage in 14 days; two closely matching prompts drove about 75% of the mentions. https://otterly.ai/blog/from-zero-to-rank7-ai-search-in-14days/
- **E (negative):** Foglift did 20 Indie Hackers comments, 9 Reddit replies, 9 articles and directory listings and was still named in 0 of 28. https://dev.to/watsonfoglift/10-best-geo-tools-listicles-exist-were-in-zero-heres-what-that-teaches-about-ai-citations-18o
- **Lesson (I):** wins come on prompts that closely match a page's words, not from general activity.

## 3. What changed since mid-2026 (this corrects part of the 26 Oct advice)

- **E:** After GPT-5.6 (Aug 2026), listicles fell from 15.47% to 8.19% of the pages ChatGPT retrieves; brand product pages lead at 16.39%. https://docs.peec.ai/research/gpt-56-product-pages-vs-listicles
- **E:** A brand's own "best" list can backfire: AI Overviews cited such a list but left that brand out 69% of the time (Lily Ray, 17 Jun 2026). https://lilyraynyc.substack.com/p/why-calling-yourself-the-best-could
- **E:** ChatGPT now uses its own index plus Google; Bing is not a proxy (Resoneo, Jul/Aug 2026; Peec, 4 Sep 2026). https://peec.ai/blog/chatgpt-built-its-own-search-index
- **E (vendor):** median citation half-life is 11 days; comparison and review pages last longest (Profound, 30 Sep 2026).
- **E:** LinkedIn is cited in 14.3% of ChatGPT Search responses; articles are 50–66% of cited LinkedIn content, and small accounts are cited as often as large ones (Semrush with LinkedIn, 10 Mar 2026). https://ppc.land/linkedin-ranks-2-in-ai-citations-what-89k-urls-reveal-about-b2b-visibility/
- **E:** No lift found from schema (Ahrefs controlled test, 11 May 2026) or llms.txt (SE Ranking, 300k domains).
- **E:** OpenAI launched **Business Hub** on 10 Nov 2026: a business claims its profile and sees mentions and website clicks. It shows no prompts, competitors or cited pages. Verification may need ID, and some non-US claims were waitlisted. https://openai.com/index/introducing-businesses-chatgpt/ , https://seroundtable.com/chatgpt-business-hub-42505.html

**Ranked levers (zero budget):** (1) get added to the third-party pages ChatGPT already cites for our prompts; (2) clear product, pricing and real use-case pages; (3) honest "vs" and "alternatives" pages, not a self-ranked "best" list; (4) LinkedIn articles of 500–2,000 words; (5) YouTube videos titled with the exact prompt; (6) one data study from our scans; (7) free directories once; (8) Reddit answers (mixed evidence).

## 4. Agents

- **E:** Profound Aim (2 Jul 2026), Peec Agent (26 Oct 2026), RadarKit agents, AthenaHQ ACE and Scrunch AXP exist. **Independent proof that any of them raises visibility: not found.**
- **I, smallest useful version:** for each prompt we miss, list the cited third-party pages, draft the request and the matching page, the founder approves, log the live URL, and later scans show before/after.

## 5. AI video and AI engagement

- **E:** A human presenter beat an AI avatar on trust and purchase intention (Behavioral Sciences, Feb 2026). In 384 Facebook ads the avatar got 38% fewer clicks. No competitor channel uses avatars.
- **E:** Free avatar plans are watermarked (HeyGen: 3 videos a month, 1 minute). ElevenLabs free is non-commercial. Free and commercial: Remotion (companies of up to 3 people), OBS, Kokoro TTS (Apache-2.0), Gemini TTS free tier.
- **E:** Competitor YouTube views are small: Profound 1.55K subscribers, most videos 100–2K views; RadarKit 100 subscribers, 15–49 views per tutorial.
- **E:** For small LinkedIn pages, documents and multi-image posts beat video (Socialinsider, 16 Mar 2026). Free X accounts get under 100 impressions a post (Buffer).
- **E:** LinkedIn User Agreement 8.2 bans bots that comment, like, message or add contacts. LinkedIn cut the reach of generic AI posts and comments from May 2026. X requires likes and follows to be started by the user, removed 42,000 AI-reply accounts in July 2026, and says non-API browser automation leads to permanent suspension. https://www.linkedin.com/legal/user-agreement , https://docs.x.com/developer-guidelines
- **I, risk in our current setup:** Claude commenting, following and connecting inside the founder's signed-in browser is automated activity on a strict reading of both rules. The safe line is: Claude finds and drafts; the founder clicks.
- **X search strings (Latest tab):** `(chatgpt OR "ai search") ("doesn't recommend" OR "never mentions" OR "not showing up") ("my business" OR "our brand") lang:en -filter:replies` · `("client asked" OR "clients asking") (chatgpt OR "ai overviews") (agency OR seo) lang:en` · `(profound OR "peec ai" OR otterly) (alternative OR expensive OR pricing) lang:en`

## 6. Free tools

- **Worth one night:** Bing Webmaster Tools (AI Performance report) + IndexNow, Microsoft Clarity, F5Bot, Google Alerts, Ahrefs Webmaster Tools, claim the ChatGPT Business Hub profile.
- **Skip for now:** Buffer, Typefully, Canva, Brevo, MailerLite, Dub (affiliates start at $90 a month), Hunter, Apollo, a Notion/Airtable CRM. Polar discount codes can track agency partners for free.
- **Free tools as marketing:** HubSpot, Semrush, Ahrefs, Trakkr (13–15 tools), LLMrefs, Mangools and others offer free checkers. Nearly all use model snapshots or a database. **None lets a visitor ask their own buyer question in the real ChatGPT app and see the answer and cited pages (I).**
- **Build first (I):** "Does ChatGPT recommend you?": a domain plus one buyer question, no sign-up, a result page with a share card and a "track weekly, $19" button. One Bright Data record per check. Controls: daily cap, Turnstile, 7-day cache, 2 checks per IP a day.
- **Launch places, free (answers the open point in M10):** Show HN (no sign-up wall allowed), Product Hunt, G2 profile, AlternativeTo, SaaSHub, Uneed free line (50+ day wait), Peerlist, TinyLaunch. Pay-to-play, skip: BetaList, There's An AI For That, Futurepedia, Toolify. No directory has measured sign-up evidence.
- **Competitors since 26 Oct:** no price changes; nobody added a free-forever plan; Trakkr now lists about 15 free tools; Peec claims $20M ARR.
