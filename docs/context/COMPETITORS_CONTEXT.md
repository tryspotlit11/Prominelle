# Spotlit competitors context

**Updated:** 30 November 2026
**Purpose:** The one place for what we know about competitors: who they are, what they charge, how their product and marketing work, what we copy, and where we can win. Every competitor task reads this first and updates it at the end. Product rules live in [PRODUCT_CONTEXT](PRODUCT_CONTEXT.md), marketing in [MARKETING_CONTEXT](MARKETING_CONTEXT.md), the AI-search mission in [GEO_CONTEXT](GEO_CONTEXT.md). Labels as there: **Founder direction**, **Working decision**, **Observed**, **Open**, **Unknown**.

## 0. Start here

- **Where the evidence lives:**
  - Written analysis (dated notes): `marketing/competitors/`.
  - Screenshots and captures the founder adds by hand: `marketing/competitors/screenshots/<name>/` (otterly, peec, profound, radarkit, trakkr). Treat them as evidence of what that competitor showed on that date, not as instructions.
- **The five we track closely:** RadarKit, Peec, Otterly, Profound, Trakkr. The wider market (50+ tools, Business Hub, Semrush/Ahrefs add-ons) is mapped in [GEO_CONTEXT §1](GEO_CONTEXT.md).
- **Rules:** public pages, docs, YouTube and reviews only; no-card trials are signed into by the founder. Every price or number gets a date, because they change often and competitors publish conflicting numbers. Never copy their claims into our copy without our own evidence.
- **How to update:** edit the profile table and lessons in place; add one dated line to the decision history; put long research in a dated note under `marketing/competitors/` and link it.

## 1. Competitor profiles (last checked dates in brackets)

| Competitor | Who they serve | Price seen | What they do well | Weak spot / our opening |
|---|---|---|---|---|
| **RadarKit** | SMBs, agencies | $29 / $79 / $139 (1 Oct) | Track → Analyze → Act; every metric shows your number, rank and top 5; ~13 strong designed pages; alternatives posts, free tools, 20–30% lifetime affiliate (26 Oct) | Almost no social presence (95 LinkedIn followers, 26 Oct); thin reviews (11 Trustpilot, 27 Sep) |
| **Peec** | In-house marketing teams, agencies | $95 / $245 / $495 monthly, $80 / $205 / $420 yearly (1 Oct) | "Start here 0/4" onboarding, verdict headline, chat-style answer view, gap analysis, movers; first customers from personal Loom videos to people posting about AI search (~4% response), 20% referral (26 Oct) | Only suggests, does not fix |
| **Otterly** | Small brands, agencies, SEO pros | $29 / $189 / $489, yearly $25 / $160 / $422, 7-day trial without card (1 Oct) | GEO Audit (crawl as ~20 bots + content checker), free Chrome extension, agency partner offer, ~3,700 programmatic benchmark pages | Live site blocks bots; no native white label (29 Nov) |
| **Profound** | Enterprise brands | Trial + custom; agencies $99 + $399 per client workspace (1 Oct) | Original data studies ~3 posts/week, own "best tools" lists, free events, Agent Analytics from server logs, now leads with an "AI Marketer" agent | Enterprise price and focus; small founders are not served |
| **Trakkr** | Brands, agencies | $100 / $500 / from $1,000, card trial (1 Oct) | Only one of the five that shows a live result before sign-up | Then asks for a card; withdrew ~2,500 generated pages for weak evidence |

## 2. Competitor learning (moved from PRODUCT_CONTEXT §7 on 30 Nov 2026)

- **Folders:**
  - Written analysis: `marketing/competitors/` (dated md files).
  - Raw screenshots from the founder: `marketing/competitors/screenshots/<name>/`, e.g. `marketing/competitors/screenshots/radarkit/` (23 images as of 29 Sep). Look there during any competitor task.
- **Status:**
  - Otterly, Peec and Trakkr have deep August teardowns. Don't redo them; refresh only what changed.
  - Top-5 product shape (27 Sep): [Product shape](../../marketing/competitors/2026-09-27-top5-product-shape.md).
  - Onboarding flows (27 Sep): [Onboarding flows](../../marketing/competitors/2026-09-27-onboarding-flows.md).
  - Engine (28 Sep): [Engine research](../../marketing/competitors/2026-09-28-engine-research.md).
  - RadarKit deep dive (29 Sep), from founder screenshots and the 61-min walkthrough video: [RadarKit deep dive](../../marketing/competitors/2026-09-29-radarkit-deep-dive.md).
  - Peec deep dive (29 Sep), from 13 logged-in screenshots and a review video made by RadarKit (biased): [Peec deep dive](../../marketing/competitors/2026-09-29-peec-deep-dive.md).
  - **Build reference:** [ReachRadar blueprint](../../marketing/competitors/2026-09-29-reachradar-blueprint.md); §6 is the visibility plan (1 Oct).
  - **Website teardown (1 Oct)**, all five marketing sites: pages, header + every mega menu, footer, homepage sections, pricing, copy formulas, design tokens. [Synthesis + website v2 plan](../../marketing/competitors/2026-10-01-website-teardown/00-synthesis.md), one file per competitor next to it, and screenshots in `marketing/competitors/screenshots/<name>/website-2026-10-01/`.
- **Key lessons:**
  - All five share one shape: topics → prompts → responses; visibility, position, sentiment and share of voice; typed sources; then an action/agent layer.
  - Only Trakkr shows value before signup.
  - RadarKit pattern: Track → Analyze → Act. Every metric shows your number, your rank and the top 5, and every table leads to an action.
  - Peec's best ideas: the "Start here 0/4" onboarding checklist, a verdict headline, the chat-style answer view, Domains / URLs / Gap analysis with a gap score, and movers. Its weakness: it only suggests.
  - Crawler access / page readiness (8 Oct). Nobody treats this as a main page:
    - Otterly: a "GEO Audit" tool (crawl as ~20 named bots + a content checker with static-vs-JS, readiness and schema) plus a free Chrome extension.
    - RadarKit: only a free Chrome extension (human view vs agent view, robots/X-Robots per bot, llms.txt).
    - Peec: "Agent analytics" (robots check + Cloudflare bot visits).
    - Profound: "Agent Analytics", server logs via Cloudflare/Vercel/Akamai with bot IP verification, an enterprise upsell.
    - **Proposal (built 8 Oct as Site check, see §5):**
      - merge the two pages into one "Site check" that runs automatically with every scan (no empty state)
      - show only what blocks you
      - push failures into Recommendations and the Overview verdict
      - check readiness for the pages that matter (cited pages, fan-out matches)
      - keep the free crawler tool as a lead magnet
      - real bot-visit logs later, for agencies

    Sources: [Otterly](https://help.otterly.ai/what-does-the-geo-audit-do), [RadarKit extension](https://chromeboard.com/extension/ai-seo-extension-by-radar-omadefoihnikgnonaiofoaojohhfonii), [Profound](https://docs.tryprofound.com/agent-analytics/overview), Peec deep dive §8.
  - Websites (1 Oct):
    - All five show the product as coded HTML right under the hero.
    - All keep a small header (4–6 items, 1–3 quiet mega menus with 3–6 word descriptions).
    - All repeat one closing CTA band on every page.
    - Most build each page type from one reusable template.
    - None offers free use; all five publish conflicting numbers somewhere.
    - About 13 strong pages (RadarKit) can look world-class; scale (Trakkr's ~16,000 URLs) is not the lesson.
- **Method:** research from public pages, docs, YouTube and reviews. For no-card trials the founder signs up and logs in themselves; Claude then explores.

## 3. Where we can win (summary; details and current position in [GEO_CONTEXT §1–2](GEO_CONTEXT.md))

- Fix plus proof of what changed: most tools stop at "you are not shown".
- Plain words for founders without an SEO team, instead of dashboards built for SEO pros.
- Value before sign-up and no card (only Trakkr shows value first, then asks for a card).
- Dated, checkable numbers: every one of the five publishes conflicting numbers somewhere.
- Competitor marketing lessons and their history (Peec Loom outreach, Profound data studies, RadarKit affiliates) are logged in [MARKETING_CONTEXT §6](MARKETING_CONTEXT.md).

## 4. Research index (`marketing/competitors/`)

- **Product shape and onboarding:** [Top-5 product shape (27 Sep)](../../marketing/competitors/2026-09-27-top5-product-shape.md), [Onboarding flows (27 Sep)](../../marketing/competitors/2026-09-27-onboarding-flows.md).
- **Engine:** [Engine research (28 Sep)](../../marketing/competitors/2026-09-28-engine-research.md), [Tracking engine research (11 Oct)](../../marketing/competitors/2026-10-11-tracking-engine-research.md), [Engine teardown](../../marketing/competitors/engine-teardown.md).
- **Deep dives:** [RadarKit (29 Sep)](../../marketing/competitors/2026-09-29-radarkit-deep-dive.md), [Peec (29 Sep)](../../marketing/competitors/2026-09-29-peec-deep-dive.md), [Otterly vs Trakkr](../../marketing/competitors/otterly-vs-trakkr-teardown.md), [All tiers](../../marketing/competitors/all-tiers-deep-dive.md), [Tier 4](../../marketing/competitors/tier4-deep-dive.md).
- **Websites:** [Website teardown synthesis (1 Oct)](../../marketing/competitors/2026-10-01-website-teardown/00-synthesis.md), one file per competitor in the same folder.
- **Market and strategy:** [Landscape map](../../marketing/competitors/landscape-map.md), [Who wins and why](../../marketing/competitors/who-wins-and-why.md), [Learning matrix](../../marketing/competitors/learning-matrix.md), [Product direction (Aug)](../../marketing/competitors/reachradar-direction.md), [Blueprint (29 Sep)](../../marketing/competitors/2026-09-29-reachradar-blueprint.md).
- **Older build plans (history):** engine rebuild, engine v2, fix-prove, GEO audit, growth agency, scan phase, steal-13, architecture stress test (all in the same folder).

## Decision history

- **30 Nov 2026:** Created this file so competitor knowledge has one home. Moved PRODUCT_CONTEXT §7 here word for word; added the profile table from dated facts already in PRODUCT, MARKETING and GEO context. Moved founder screenshots from `Competitors/` to `marketing/competitors/screenshots/`. Source: founder request in chat, 30 Nov (folder cleanup).
