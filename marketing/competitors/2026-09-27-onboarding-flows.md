# Top 5: how each one takes a stranger from domain to app

_Researched 27 Sep 2026. Public sources only; nothing was signed up for or submitted. Trakkr and RadarKit screen text comes from their public front-end JS bundles, so it's exact but may change on the next deploy. Profound's post-signup screens are not public._

## Flows, side by side

| | Value before signup? | Signup | What they ask | Auto-filled from domain | First data |
|---|---|---|---|---|---|
| **Trakkr** | **Yes.** Live ChatGPT result on ~5 questions + a site finding, before email | Google or work email, magic link, no password. Card required (14-day trial) | Domain → "Myself or a client/prospect?" → confirm brand → topics/prompts → region → card | Brand, description, industry, audience, competitors, prompts | Teaser instantly; full 8-engine report ~3 min |
| **RadarKit** | No | Name, email, password (or Google) + email verify. 7-day trial, card unclear | Welcome modal ("where did you hear about us?") + 4 video slides → **pick plan** → project name, URL, country (locked) → prompts grouped by topic → Create | Topics + prompts from a live crawl | 15–30 min |
| **Peec** | No | Google / Microsoft / work-email magic link. 7 days, no card, personal email blocked | Domain → brand profile review (8 fields) → markets → topics → branded/intent mix → accept/reject prompts one by one | Full brand profile; competitors later from real answers | Within 24 h |
| **Otterly** | Only via separate free prompt tools (email asked at the end) | First name, last name, email (or Google/SSO). 7 days, no card; +7 with a demo | URL, brand, country, language → competitors → prompts (≥15) | Competitors, prompts | "A couple of minutes" |
| **Profound** | Free AEO report, **emailed** | One email field for sign-up and sign-in. Trial only; everything else needs sales | Mostly automatic; the trial prompt set is fixed by industry | Category, competitors, prompts | 24–48 h |

## Patterns worth copying

1. **Domain is the only real input.** Everyone auto-generates the brand, competitors and prompts. Nobody should ask for prompts (matches the August finding).
2. **One "confirm" screen, with every field editable.** Trakkr and Peec: "Edit anything that's off."
3. **Passwordless:** Google or a magic link (Trakkr, Peec, Profound).
4. **Animated "reading your site" step** during the wait (Trakkr, RadarKit).
5. **Agency fork:** "Myself or a client?" changes the copy, so the same flow works as a pitch audit (Trakkr).
6. **Prompts grouped by topic, accept/reject, plan-limit counter** (RadarKit, Peec).
7. **Checklist with some items already ticked** after signup (Trakkr, 2 of 7).
8. **Attribution question** as a single field (RadarKit).
9. **Resume link** for people who abandon (Trakkr).

## Where they are weak (our opening)

- Four of the five show nothing until you sign up. Only Trakkr shows value first, and it then asks for a card.
- The wait for first data is long: 15 min to 48 h. Empty dashboards are a common review complaint (Peec).
- Too many overlapping prompts to clean up (Peec). Dashboards are dense and overwhelming (Profound, Peec, Otterly).
- None of them hands you a ready-made first fix at onboarding; Peec deliberately doesn't write fixes.

## Recommended ReachRadar flow (80/20)

1. **Domain** (homepage, already built).
2. **Reading your site (~10 s):** auto profile + 3–5 competitors + 5 buyer questions.
3. **One confirm screen:** "Your brand or a client's?" plus editable profile, competitors and questions. Skippable with sensible defaults.
4. **Live scan that streams answers one by one**, so the first result shows in about a minute.
5. **Free result, no signup:** verdict, which competitor was named instead, the top pages AI read, and **one ready-made fix**.
6. **Gate: "Save and track every week"** → Google or email magic link, no password, **no card**.
7. **Into the app:** checklist with 2 of 5 already done, the scan saved as the baseline, the weekly re-scan scheduled, and an email when anything changes.

**Claim boundary:** our engine is web search + our own model, not a reading of ChatGPT itself, so the flow must not say "ChatGPT says…".

## Sources

- **Trakkr:** trakkr.ai, trakkr.ai/pricing, trakkr.ai/trakkr-for/agencies, `trakkr.ai/assets/StartOnboardingV3-*.js`, amicited.com/reviews/trakkr-review
- **RadarKit:** radarkit.ai, /pricing, /register + `/build/assets/{new,aiAnalyzing,addKeywords,dashboard,overview,verify-email}-*.js`, trustpilot.com/review/radarkit.ai
- **Peec:** app.peec.ai/sign-up, docs.peec.ai/{project-profile,setting-up-your-prompts,identifying-your-competitors,quickstart-guide}.md, peec.ai/changelog, organikpi.com, visible.seranking.com
- **Otterly:** otterly.ai, otterly.ai/geo-tools, geo.otterly.ai/geo/ai-prompt-research-advanced, app.otterly.ai/sign-up, help.otterly.ai/{free-trial,set-up-a-brand-report,otterlyai-onboarding-guide,monitoring-interval}
- **Profound:** tryprofound.com, /pricing, /aeo-report, platform.tryprofound.com/welcome, help.tryprofound.com (topics and prompts), generatemore.ai review

## Addendum, 29 Sep: founder's screenshots (RadarKit video, Otterly and Trakkr logged-in flows)

- **RadarKit** (inside the dashboard, already signed in):
  - 3-step bar: Add site → Scraping → Review Prompts.
  - Add site: project name, URL with favicon, engine chips, and a searchable country ("Can't find your region? Request it").
  - Review Prompts: a "98 Prompts Available" plan counter, a topic name, 10 suggested prompts (edit/delete), "Add your own prompt". Continue stays disabled until the topic is named.
- **Otterly:**
  - Pink login card: email first, Google, SSO.
  - Split onboarding: form on the left; on the right, a skeleton dashboard that fills with what you type (your name, brand, then a brand ranking table with your competitors and your brand highlighted).
  - Steps: About you (name, Agency/Brand cards, "How did you hear about us?") → brand website, name, country, language → auto-found competitors (name + domain + logo, editable) → 15/15 prompts pre-ticked ("add at least 15").
  - Then it lands straight in the dashboard behind a blur, with loading modals ("Checking everything…", "Reading AI answers like a human would", progress bar) and a trial banner.
- **Trakkr:**
  - Split layout: a minimal form on the left; on the right, a halftone background with a floating card that changes every step (testimonial → live "8 AI models, 1 of 8 queried" → agency features → score + ranking → report preview).
  - Steps: domain (the disabled button reads "Enter a domain to continue") → analyzing checklist → Myself / Client (+ agency name) → confirm brand, description and 5 competitor chips ("Wrong domain?") → **real teaser**: "AI didn't cite X in 3 buyer-intent searches", with a sample answer and an llms.txt finding → topics (5 topics, 23 prompts daily), market Global/English → trial timeline (today, reminder on day 11, charge on day 14) → "Start tracking", $0 today, Stripe.
  - The email gate sits between the teaser and the setup ("Signed in as …").
- **Correction:** none of the three has a permanent free plan. RadarKit and Otterly are 7-day trials; Trakkr is a 14-day trial with a card, then $100/mo. What they do well is the flow (one question per screen, a live preview, a real finding before commitment, straight into the dashboard), not freemium.
