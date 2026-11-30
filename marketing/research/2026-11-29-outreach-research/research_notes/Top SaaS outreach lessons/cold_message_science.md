# The data-backed science of cold outreach messages (cold email + cold DMs), 2023–2026

Scope: which message features measurably raise reply and positive-reply rates, from the largest datasets and best-known practitioners, filtered for what transfers to short LinkedIn/X DMs for a tiny low-ticket SaaS.

Source labels used on every number:
- **[V]** = vendor's own platform data (the company sells outreach/sales software; not audited)
- **[VS]** = vendor-run survey of buyers or sellers
- **[VC]** = vendor case study or customer testimonial (single account, selected for marketing)
- **[S]** = secondary: a number relayed by another site; the primary page was not seen
- **[P]** = practitioner anecdote, self-reported, no stated sample
- **[I]** = independent (no outreach-tool stake). Almost nothing in this field is independent; this is noted where it matters.
- Years: data year given where stated; "pub." = publication year when the data year is not stated.

Key caveat for the whole note: there is no peer-reviewed, independent large-sample study of cold B2B messages. Every large dataset below comes from a tool vendor (Gong, Lavender, Instantly, Hunter, Belkins, Expandi, Woodpecker, lemlist). Their definitions differ (per-recipient vs per-step reply rate; including or excluding negatives), which is why published "average reply rates" span 0.45% to 5%+ ([lemlist summary notes a 7.6x spread between published benchmarks](https://lemlist.com/blog/cold-email-benchmarks/)). Treat directions that several datasets agree on as reliable; treat exact lift percentages as directional.

---

## 1. Which message features measurably raise reply rates (length, reading level, first line, questions, CTA, "you" vs "I", pitch language, price, links, timing)

### Takeaway
The features with the most consistent evidence across datasets are: short (3–4 sentences, under ~80–100 words), simple language (3rd–5th grade), problem-not-pitch, one question at most, and a low-friction interest/value CTA instead of a meeting ask. Timing, subject-line tricks, images and attachments barely move replies.

### Cited Findings

**Length (word / sentence count)**
- Gong + 30 Minutes to President's Club (30MPC) analysis of 28M+ cold emails (pub. July 2025): the highest reply rates come from emails of **3–4 sentences**; ideal length is **100 words or fewer**; example "good" email is ~50 words / 4 sentences vs a 9-sentence, 250+ word "bad" email. [V] — [Gong Labs / Jason Bay, "Does cold email even work any more?"](https://www.gong.io/resources/labs/does-cold-email-even-work-any-more-heres-what-the-data-says/)
- Gong (Jan 2026, based on "1M+ executive sales cycles"): reply rates **drop sharply once emails exceed 100 words**; best-performing emails to executives are **50–100 words** (chart values not given in text). [V] — [Gong, "Do execs really reply to cold email?"](https://www.gong.io/blog/do-execs-really-reply-to-cold-email-here-s-what-the-data-says)
- Gong (pub. 2021, "millions" of emails): **30–150 words** "significantly more effective in booking a meeting" (no % given). [V] — [Gong cold email stats](https://www.gong.io/blog/cold-email-stats)
- Instantly 2026 Benchmark Report (2025 data, "billions of interactions"): elite first-touch emails are **under 80 words**. [V] — [Instantly Cold Email Benchmark Report 2026](https://instantly.ai/cold-email-benchmark-report-2026)
- Hunter, ~34M cold emails (2022–2024, outlier campaigns removed): reply rate by length is nearly flat — best bucket **20–39 words = 4.5%**, 40–59 words = 3.4%, 60–79 = 4.0%, 80–99 = 4.1%, 200+ = 3.7%; under 100 words averaged 3.9% vs 3.7% for longer. The author says the difference "isn't spectacular." [V] — [Hunter, cold email word count](https://hunter.io/blog/cold-email-word-count)
- Lavender recommends **25–50 words** for first outreach (number relayed, no reply rate attached). [S] — [Autobound summary of Lavender data](https://www.autobound.ai/blog/how-writing-style-impacts-sales-email-performance)
- Lavender example: cutting an email from 141 to under 56 words doubled reply rate from 3% to 6% (single case; other variables changed too). [S][VC] — [Prospeo write-up](https://prospeo.io/s/how-long-should-a-cold-email-be)
- Conflict: Hunter's 2025 report says both **61–80 words and 181–200 words** got "comparatively high" reply rates (no figures). [V] — [Hunter State of Cold Email](https://hunter.io/the-state-of-cold-email). Takeaway: length matters less than relevance once you are under ~100 words.

**Reading level / readability / mobile**
- Lavender, 28.3M sales emails (year not stated): emails at a **3rd–5th grade reading level get 67% more replies** than higher reading levels; **>70% of sales emails are written at 10th grade or above**. [S][V] — [Autobound summary of Lavender data](https://www.autobound.ai/blog/how-writing-style-impacts-sales-email-performance)
- Lavender (Will Allred, Feb 2026, 231,818 cold emails across ~50k inboxes): clean, **mobile-friendly formatting produces 83% more replies** on average; an email's first impression is **8x more likely to happen on mobile**. [V] — [Lavender, 5 takeaways from the latest benchmark report](https://lavender.ai/blog/5-takeaways-from-our-latest-cold-email-benchmark-report)
- Lavender: "the average reading time per email is 11 seconds" (no sample stated, pub. 2023). [V] — [Lavender cold email tone tips](https://lavender.ai/blog/cold-email-tone-tips)
- Older, general (not cold) email: Boomerang, 40M+ emails (2016): 3rd-grade-level emails got a **53% response rate vs 39% for college level** (36% higher). [V, 2016] — [Boomerang blog](https://blog.boomerangapp.com/2016/02/7-tips-for-getting-more-responses-to-your-emails-with-data/); [Fortune coverage](https://fortune.com/2016/03/02/ignored-emails-communication-work/)

**Subject line / first line (the "preview")**
- Gong/30MPC (28M+ emails, pub. 2025): **buzzwords and numbers in subject lines reduce open rates by up to 17.9%**; subject lines should be priority-based, in the prospect's language, avoid numbers, questions and selling; social proof works in the body but not the subject. [V] — [Gong Labs](https://www.gong.io/resources/labs/does-cold-email-even-work-any-more-heres-what-the-data-says/)
- Gong (Jan 2026): **1–4 word** subject lines open best for executives; execs typically decide to open in <3 seconds and read opened emails ≤9 seconds (presented as typical behavior, not a Gong measurement). [V] — [Gong exec study](https://www.gong.io/blog/do-execs-really-reply-to-cold-email-here-s-what-the-data-says)
- Hunter (31M emails sent in 2025): "Quick question" subject lines got **2.5% reply vs 2.9%** for other subjects (worse); two custom attributes in the subject lifted opens 40.2% vs 35.4%. [V] — [Hunter State of Cold Email](https://hunter.io/the-state-of-cold-email)
- Instantly: "timeline-based" openers (recent funding/launch/acquisition) reported at **10.01% reply** vs "problem-hook" openers at 4.39% (but 48.3% of problem-hook replies positive) and generic openers 0.5–2%. Figures attributed to outside sources with no method or sample; weak. [V][S] — [Instantly, 20 openers tested](https://instantly.ai/blog/email-openers-for-cold-outreach-20-templates-tested-across-50k-emails/)

**Questions**
- Lavender: emails with **0 or 1 question get similar, optimal reply rates; replies drop when multiple questions are added** (pub. 2023; no sample stated in text). [V] — [Lavender cold email tone tips](https://lavender.ai/blog/cold-email-tone-tips)
- Conflict (older, general email): Boomerang 2016 found emails with 1–3 questions were 50% more likely to get a reply than none, and 8+ questions did worse. [V, 2016] — [Boomerang via search summary / blog](https://blog.boomerangapp.com/2016/02/7-tips-for-getting-more-responses-to-your-emails-with-data/). Reply.io research found zero-question cold emails had the highest average reply rate. [V] — [Reply.io research PDF](https://reply.io/wp-content/uploads/How-to-write-better-cold-emails-Reply-Research.pdf). Consensus for cold: one question max, usually the CTA.

**CTA: interest/value ask vs meeting ask**
- Gong Labs, 304,174 emails (pub. 2020; success = meeting booked within 10 days): the **Interest CTA** ("Are you interested in learning more about X?") is the **highest-performing CTA for cold emails**; a Specific-time ask ("Tuesday at 4pm?") succeeded only **15%** of the time cold vs **37%** inside active deals (where Interest fell to 25%). Exact cold Interest figure is chart-only. [V, 2020] — [Gong, "This surprising cold email CTA"](https://www.gong.io/resources/labs/this-surprising-cold-email-cta-will-help-you-book-a-lot-more-meetings/)
- Gong (Jan 2026): CTAs that include an **offer of value outperform plain meeting requests** (no number in text). [V] — [Gong exec study](https://www.gong.io/blog/do-execs-really-reply-to-cold-email-here-s-what-the-data-says)
- Hunter 2025 report: decision makers prefer open-ended CTAs such as "Can I send more info?" over meeting requests (no numbers). [VS] — [Hunter State of Cold Email](https://hunter.io/the-state-of-cold-email)
- Alex Berman: soft CTA ("Worth a quick chat?") "outperforms" a calendar ask "in almost every split test I've run" (no numbers). [P] — [Alex Berman](https://alexberman.com/cold-email-mistakes-killing-your-reply-rate)
- X DM anecdote: one founder messaging 300+ investors/partners on X found switching from a "quick chat" ask to asking for their thoughts meaningfully raised replies. [P] — [Indie Hackers](https://www.indiehackers.com/post/lessons-from-messaging-300-investors-or-potential-partners-on-x-326c04ba01)

**Pitch language, "you" vs "I", tone**
- Gong/30MPC (28M+): **pitching reduces reply rates by as much as 57%**. [V] — [Gong Labs](https://www.gong.io/resources/labs/does-cold-email-even-work-any-more-heres-what-the-data-says/)
- Gong (pub. 2021): **ROI language lowers success rates by 15%**; "thoughts?" may raise replies but **cuts meetings booked by 20%**; "I never heard back" raises replies but **cuts meetings by 14%**; "hope all is well" was associated with **+24% meetings**. [V] — [Gong cold email stats](https://www.gong.io/blog/cold-email-stats)
- Gong (Jan 2026): buzzwords and vague ROI claims "significantly reduce reply rates"; C-level executives are **30.2% less likely to reply** to cold email than non-executives. [V] — [Gong exec study](https://www.gong.io/blog/do-execs-really-reply-to-cold-email-here-s-what-the-data-says)
- Hunter buyer survey (2026 report, n not stated): **65%** say cold emails fail because they are **too sales-focused**, **61%** lack of relevance, **48%** generic/impersonal; **69%** of US decision makers are bothered if AI wrote the email. [VS] — [Hunter State of Cold Email](https://hunter.io/the-state-of-cold-email)
- Gong survey (2023): **87% of buyers** say the sales emails they get don't address a relevant challenge at their organization. [VS] — [Gong, 4 data-backed ways](https://www.gong.io/blog/4-data-backed-ways-to-increase-your-email-reply-rate-and-book-that-meeting)

**Price mention**
- No controlled study found. Vendor opinion (FirstSales): for deals under ~$5k/year, a starting price or range can help prospects self-qualify; untested. [V opinion] — [FirstSales, pricing in cold email](https://firstsales.io/blog/pricing-in-cold-email)

**Links, images, attachments, tracking**
- Hunter (2025 send data): **open tracking off = 7.4% reply vs 4.4% with tracking on (+68%)**; custom domain 5.2% vs freemail 2.5%; images, attachments and emojis had "no meaningful effect." [V] — [Hunter State of Cold Email](https://hunter.io/the-state-of-cold-email)
- Backlinko/Pitchbox 12M outreach emails (2019): social-profile links in the signature → +9.8% response. [V, 2019] — [Backlinko email outreach study](https://backlinko.com/email-outreach-study)
- X platform: identical messages, suspicious links, short intervals and new accounts can trigger restrictions even below the DM cap (2026 guide). [P] — [Postory](https://postory.io/blog/twitter-dms-strategy)

**Timing**
- Instantly (2025 data): replies peak **Tuesday–Wednesday, Wednesday highest**. [V] — [Instantly 2026 report](https://instantly.ai/cold-email-benchmark-report-2026)
- Hunter (2025): day of week "didn't move the needle." [V] — [Hunter](https://hunter.io/the-state-of-cold-email)
- Belkins LinkedIn (2025, 15M contacts): day-of-week spread is **under 1 percentage point** (Thu/Mon ~7.4%, Fri/Sat 6.9%). [V] — [Belkins LinkedIn study](https://belkins.io/blog/linkedin-outreach-study)
- Backlinko (2019): Wednesday best, Saturday worst, ~2 pp gap; weekdays +23.3% vs weekends. [V, 2019] — [Backlinko](https://backlinko.com/email-outreach-study)

### Inferences
- For a DM, the email "subject line" maps to the first ~40–90 characters shown in the inbox preview; the evidence (Gong subject-line data, Lavender mobile data) says that preview should be about them, plain, and free of numbers/hype.
- "You vs I" has no direct measured study, but the strongest proxies (pitching −57%, "too sales-focused" is the #1 buyer complaint at 65%) point the same way: the message should be mostly about the recipient's situation.
- Length lifts are real but small once under ~100 words (Hunter's buckets differ by ~1 pp); relevance and offer dominate. Short DMs already sit in the "short" zone, so cutting further is not the lever.
- "Thoughts?" and "I never heard back" raise replies but lower meetings (Gong) — a useful warning that reply rate alone can be gamed by curiosity or guilt; track positive replies and conversions.

### Gaps
- No primary study isolating "you" vs "I" ratio in cold messages found.
- No controlled data on mentioning price in a first cold message.
- Lavender's 67% reading-level figure and 25–50 word recommendation were seen only via secondary summaries; the primary Lavender page showing them was not retrieved.
- Gong's exact cold-email Interest-CTA success rate is chart-only and not in the page text.

---

## 2. What kind of personalization lifts replies, and what does signal/trigger-based outbound measurably add?

### Takeaway
Personalization tied to a real reason-to-reach-out (their activity, a company event, or proof from similar businesses) is what lifts replies — roughly 1.5–3x in Gong's data. Token personalization (name, company) gives a smaller lift (~+56% in Hunter's data). Signal-based outbound claims 2–4x lifts, but every number comes from vendors selling signals.

### Cited Findings
- Gong Labs (2023; 30,000+ prospecting emails from 250+ companies, 2,300+ classifiers): [V] — [Gong, 4 data-backed ways](https://www.gong.io/blog/4-data-backed-ways-to-increase-your-email-reply-rate-and-book-that-meeting)
  - **Activity-based** personalization (web activity, content downloads, events, prior conversations): **3x replies and scheduled meetings**.
  - **Company-based** (company news, product releases, milestones): **triples reply rates for directors and above**; little correlation for lower-level buyers.
  - **Individual-based** (promotion, interests, hobby, life event): **more than doubles** reply rate for non-managers; only **+50%** for directors and above.
  - **Industry-based** (similar-company examples, social proof, case studies): **+88%** reply rate.
- Hunter (31M emails, 2025): body with **two custom attributes = 5.6% reply vs 3.6% with none (+56%)**; manually edited emails **5.2% vs 4.4%** fully automated (+18%). Buyer survey: **67%** say personalization based on public info makes them more likely to reply. [V][VS] — [Hunter State of Cold Email](https://hunter.io/the-state-of-cold-email)
- Woodpecker (20M+ emails, year not broken out): **advanced personalization up to ~17–18% reply vs ~7–9%** for basic/no personalization (~2x). [V] — [Woodpecker cold email statistics](https://woodpecker.co/blog/cold-email-statistics/)
- Backlinko/Pitchbox 12M emails (2019): personalized body **+32.7%** replies; personalized subject **+30.5%**. [V, 2019] — [Backlinko](https://backlinko.com/email-outreach-study)
- Counterpoint: Gartner survey of 1,464 B2B buyers (2025): **53%** said personalization did more harm than good. [I, analyst survey; seen via secondary] — [Autobound summary](https://www.autobound.ai/blog/how-writing-style-impacts-sales-email-performance)
- Becc Holland (premise-based personalization): reports **90%+ response from very senior executives** when engaging with content they authored (anecdotal, secondhand). Her hierarchy: prospect's own content (post, article, podcast) > individual signals > company info. [P][S] — [PersistIQ write-up of Flip the Script webinar](https://www.persistiq.com/?p=1778)

**Signal / trigger-based outbound (all vendor data)**
- Unify: signal-driven outbound replied to **73% more often** than cold outbound (own product data, 2026; Unify says it has no single average reply rate because the dataset doesn't exist). [V] — [Unify, buying signals cold email](https://www.unifygtm.com/explore/buying-signals-cold-email)
- Unify case study (Quo): switching from cold-list sequences to signal-led outbound → **2.5x reply rate, 25% of replies positive**. [VC] — [Unify, signals to trigger outbound](https://www.unifygtm.com/explore/signals-to-trigger-marketing-outbound)
- UserGems: traditional outbound **1–2%** vs signal-based **6–20%**; customer Catalyst went from <2% to 11% and 14% on two sequences. [V][VC] — [UserGems, signal-based outbound triggers](https://www.usergems.com/6sense-limitations/signal-based-outbound-the-exact-triggers-that-drive-reply-rates)
- Landbase: triggered outreach typically yields **2–4x** first-touch replies. [V] — [Landbase glossary](https://www.landbase.com/glossary/triggered-outreach)
- Clay: reports a **33% reply rate** for customer Verkada (just under half became demos); Clay's own blog admits **job-change plays "are not that great at getting meetings."** [VC] — [Clay, intent signals for outbound](https://www.clay.com/tools/intent-signals-outbound-sales); [Clay, champion departure as signal](https://www.clay.com/blog/how-we-turn-a-champions-departure-into-a-buying-signal)
- Freelancer Clay + Instantly build: 539-lead signal list → **5.9% reply**; same studio had sent 16,000+ static-template emails with **zero positive replies**. [VC] — [Contra case study](https://contra.com/p/UeNW2gP2-signal-based-outbound-machine-for-splash-creative)
- Clay community: a team using only open-job-posting signals reported very low positive replies (~1/month on some campaigns). [P] — [Clay community thread](https://community.clay.com/x/general/jaxtstas160k/optimizing-outbound-campaigns-boost-reply-rates--e)

### Inferences
- The best-supported "personalization" is a premise: an observation that explains why this person, why now. Gong's 3x for activity-based and Holland's "their own content" hierarchy agree. For a DM, the person's own recent post about the problem is the highest-grade trigger.
- Industry/peer proof (+88%) is cheap to add in one line and is among the larger measured lifts.
- Signals that are weakly tied to the problem (job postings, job changes) underperform in practitioners' own reports; the trigger must connect to the specific pain the product solves.

### Gaps
- No independent, controlled study of signal-based vs list-based outbound exists; all lift figures (73%, 2.5x, 2–4x, 6–20%) are vendor claims.
- No public data on Clay usage across many teams (only selected case studies).

---

## 3. Proven practitioner frameworks — which have evidence

### Takeaway
The big-name frameworks converge on one structure: a reason/observation, the buyer's problem in their words, a sliver of proof, and a low-friction question. Only the Gong/30MPC (Jason Bay) version is backed by a large dataset; the rest rest on practitioner experience.

### Cited Findings
- **Jason Bay (Outbound Squad) with Gong/30MPC, 28M+ emails (pub. 2025):** recommended structure = (1) relevant reason for reaching out, (2) problem in the buyer's language, not a pitch, (3) social proof from similar logos/industries, (4) clear, easy-to-answer CTA; 3–4 sentences, under 100 words; avoid buzzwords, "all-in-one" pitches, AI mentions and ROI claims. Data: average rep sends **344 cold emails per meeting**; **top 10% book 8.1x more meetings**, top 25% 4.3x; **top reps get 4.2x more replies**; 10%+ reply rate called the "gold standard" (from Bay's client experience, not the dataset). Bay has trained 10,000+ reps. [V + P] — [Gong Labs / Jason Bay](https://www.gong.io/resources/labs/does-cold-email-even-work-any-more-heres-what-the-data-says/)
- **Josh Braun ("poke the bear," permission-based):** a single low-pressure question that surfaces a problem the prospect hasn't named, rather than pitching; framework summaries describe a 4-part structure (trigger, think/problem, third-party credibility, talk/soft ask). A claimed "35% response rate" article could not be verified; no measured dataset found. [P][S] — [Something Inc. on poke the bear](https://somethinginc.com/blog/poke-the-bear-vs-ai-volume-outbound-debate/); [eChai summary of Braun](https://echai.ventures/startingup/r/how-to-get-a-35-cold-email-response-rate-without-selling-your-soul--r-how-to-get-a-35-cold-email-response-rate)
- **Becc Holland & Will Allred (Lavender):** a training summary says both converge on four sentences, each doing one job; benchmark target **3–7% reply, 1–2% positive reply** (a training target, not a measured result). [S] — [Pulse RevOps training doc](https://pulserevops.com/knowledge/st146)
- **Lavender (Will Allred), 231,818 emails (Feb 2026):** emails scoring "A" on Lavender's coach show reply lifts by persona — e.g. **ops A-grade emails 5.4% reply (+58%)**, **finance A-grade +79%** (only 6.1% of finance emails earn an A); technical buyers 5.2% reply. [V] — [Lavender Cold Email Benchmark Report](https://www.lavender.ai/blog/the-cold-email-benchmark-report)
- **Alex Berman:** fix the offer before the copy; open with a specific observable trigger; add case study/proof; soft CTA; each follow-up a new angle; plain text, no images or tracking links; send first 200 yourself; expect 60–90 days of iteration. Numbers are single-client anecdotes (e.g., 9 replies from 1,400 sends before deliverability fixes → 25% positive reply after). [P] — [Alex Berman](https://alexberman.com/cold-email-mistakes-killing-your-reply-rate)
- **Mailshake A/B test (Feb 2026; 206 prospects, 4 emails):** variant that dropped "potential partner," **explained why the prospect was contacted**, and added targeting criteria in a P.S. → **18% reply vs 9.8%**, with >70% of replies positive. Small sample, not significant by the article's own 100-replies rule. [VC] — [Mailshake A/B case study](https://mailshake.com/blog/cold-email-ab-test/)
- **Loom video audit tactic:** Intercom case study **+19% cold reply rate** with personalized Loom videos; Loom claims 4x (internal); Salesloft (Vidyard partner) up to **+26%**. [VC] — search summary of [Loom Intercom case](https://www.loom.com/customers/intercom) and [Salesloft–Vidyard](https://www.salesloft.com/resources/blog/salesloft-vidyard)
- **Free audit / value-first offer:** no controlled data found. Closest evidence is Gong's 2026 finding that offer-of-value CTAs beat meeting requests (no number). [V] — [Gong exec study](https://www.gong.io/blog/do-execs-really-reply-to-cold-email-here-s-what-the-data-says)
- **Kyle Coleman (Clari):** no numeric results found in this search round.

### Inferences
- A "free finding" offer (show one concrete result, offer the rest) fits the evidence chain: value-offer CTA (Gong) + activity/premise personalization (Gong 3x, Holland) + no pitch (−57%). It is the DM equivalent of the Loom audit without the time cost.
- Explaining *why you picked them* was the single change in the Mailshake test that nearly doubled replies — cheap to copy in one DM line.

### Gaps
- No primary numbers for Josh Braun, Kyle Coleman or Becc Holland frameworks beyond anecdotes.
- No independent data on Loom/video audits; vendor claims range from +19% to 4x.

---

## 4. Volume vs quality — what reply rates top teams get, and how

### Takeaway
Average cold email reply is ~3–5%; the top 10% clear ~10%+. Top performers get there with smaller, tighter batches, hand-edited messages, and clean deliverability — not volume. Small lists beat big blasts by roughly 2–2.5x in every dataset that measured it.

### Cited Findings
- Instantly (2025 data): platform average **3.43%**; top 25% **5.5%+**; top 10% **10.7%+**; teams with stable domain health +15–20% replies. [V] — [Instantly 2026 report](https://instantly.ai/cold-email-benchmark-report-2026)
- Hunter (31M emails, 2025): average **4.5%**; sales outreach use case **3%**. Sequences to **21–50 recipients = 6.2% vs 500+ = 2.4%**; 20–49 sends/day per account 5.7% vs 4.5% average; contacting **1–2 people per company 5.1% vs 3+ = 3.5%**. [V] — [Hunter State of Cold Email](https://hunter.io/the-state-of-cold-email)
- Belkins: campaigns **under 50 recipients 5.8% vs 500+ 2.1%** (16.5M-email study; could not confirm on Belkins' own page — relayed by Woodpecker and others). [S] — [Woodpecker citing Belkins](https://woodpecker.co/blog/cold-email-statistics/)
- Gong/30MPC: average rep needs **344 emails per meeting**; top 10% book **8.1x** more meetings. [V] — [Gong Labs](https://www.gong.io/resources/labs/does-cold-email-even-work-any-more-heres-what-the-data-says/)
- Positive-reply share: one analysis reports average reply **2.09%**, only **14.1% of those positive**. [S] — relayed in search results from Sales.co via [Instantly reply-rate benchmarks](https://instantly.ai/blog/cold-email-reply-rate-benchmarks)
- Apollo: **3–6%** is a normal, healthy B2B cold email reply rate in 2026. [V] — [Apollo insights](https://www.apollo.io/insights/what-is-a-good-benchmark-for-reply-rates-in-cold-outreach)
- Definitions conflict: Belkins' per-step average is **0.45–0.59%** on 7.5M emails (2025) vs per-recipient averages of 3–5% elsewhere. [V] — [Belkins follow-up study 2026](https://belkins.io/blog/sales-follow-up-statistics); [lemlist summary](https://lemlist.com/blog/cold-email-benchmarks/)
- AI-assisted vs not (LinkedIn, Expandi data in Belkins 2026): AI-prompted messages **7.3% vs 7.0%** without — a 0.3 pp gap on 390k vs 13.9M contacts. [V] — [Belkins LinkedIn study](https://belkins.io/blog/linkedin-outreach-study)

### Inferences
- The quality levers that measurably matter are list fit (small, tight segments), a reason for contact, and human editing. AI generation alone adds little (+0.3 pp), and 69% of buyers dislike AI-written outreach.
- Reply rate overstates success: only ~1 in 7 replies may be positive (single secondary source), and Gong's "thoughts?"/"never heard back" data shows curiosity replies don't become meetings.

### Gaps
- No dataset found that reports positive-reply rate across a large, multi-vendor sample; positive-reply figures are scattered and definitional.

---

## 5. Follow-ups — how many, how spaced, adding value, and the "breakup" message

### Takeaway
In email, roughly 40–60% of all replies come after the first message, and returns fade after about 3–5 touches; 4+ emails sharply raises unsubscribe/spam complaints. Short, conversational, new-angle follow-ups beat "just checking in." There is no rigorous data on breakup emails.

### Cited Findings
- Instantly (2025 data): **58% of replies from step 1, 42% from follow-ups**; best sequences 4–7 touches spaced **3–4 days** apart; **reply-style (conversational) follow-ups outperform formal ones by ~30%**. [V] — [Instantly 2026 report](https://instantly.ai/cold-email-benchmark-report-2026)
- Belkins (7.5M emails, 2025): follow-up steps 2–6 produce **58.6% of all replies** (step 1 = 41.4%); **step 3 alone books 35.6% of email-sourced meetings**, more than steps 1 and 2 combined; recommended **3–5 steps**, step 6 adds minimal value. [V] — [Belkins follow-up statistics 2026](https://belkins.io/blog/sales-follow-up-statistics)
- Belkins (16.5M emails, 2024 data, earlier edition): per-step reply rose slightly through the second follow-up (6.64% → 6.66% → 6.94%) then fell (5.75% third, 3.01% fourth); **4+ emails more than tripled unsubscribe and spam-complaint rates**; best single-email campaigns hit 8.4%. Seen via search summary of the 2025 edition. [V][S] — [Belkins 2025 edition](https://belkins.io/blog/sales-follow-up-statistics?frame=0)
- Hunter (2025): **one message 3.3% vs three messages 6.8%** total reply (+106%). [V] — [Hunter State of Cold Email](https://hunter.io/the-state-of-cold-email)
- Woodpecker: **4–7 step sequences 8.3% vs 4.1%** with no follow-ups. [V] — [Woodpecker](https://woodpecker.co/blog/cold-email-statistics/)
- Backlinko/Pitchbox (2019): **one follow-up +65.8%** replies; multi-message, multi-contact sequences +160% vs single message to single contact. [V, 2019] — [Backlinko](https://backlinko.com/email-outreach-study)
- Content of follow-ups: Gong (2021) "I never heard back" −14% meetings; "just checking in" −14% meetings (Saleshandy, relayed). [V][S] — [Gong cold email stats](https://www.gong.io/blog/cold-email-stats); [Woodpecker](https://woodpecker.co/blog/cold-email-statistics/)
- LinkedIn sequences: Expandi Messenger campaigns (to existing connections) **8.7% first action + 3.5% subsequent = 12.2%**; Connector campaigns **4.0% first + 4.0% subsequent = 7.9%** (8.5M contacts) — i.e., about half of LinkedIn replies come after the first message. [V] — [Belkins LinkedIn study](https://belkins.io/blog/linkedin-outreach-study)
- Breakup email: no rigorous study found. Cited anecdotes: HubSpot ~33% response on its own breakup emails; a DTC founder 10–15%. [P][S] — search results incl. [Mixmax breakup templates](https://www.mixmax.com/blog/breakup-email-templates-that-get-replies)

### Inferences
- The follow-up data is the strongest-replicated finding in the field (Instantly, Belkins, Hunter, Woodpecker, Backlinko all agree): a single touch leaves roughly 40–60% of possible replies unclaimed.
- **This conflicts with a current house rule** (never send a second DM to someone who did not reply). The evidence comes from email and LinkedIn sequences, not X DMs, and over-following raises complaints (Belkins 3x at 4+ touches), so the rule may be a deliberate brand/safety choice — flag for the founder, don't override it. A middle path the evidence supports: at most one follow-up, 3–7 days later, short, conversational, adding a new piece of value (e.g., a second finding), never "just checking in."
- The Belkins step-3 meeting spike suggests later touches reach buyers with real intent; but a one-message DM strategy can only capture first-touch intent.

### Gaps
- No data on follow-up effects specifically for X DMs.
- No controlled breakup-email data.

---

## 6. Transfer to LinkedIn and X DMs — benchmarks and what's different

### Takeaway
LinkedIn messages average roughly 6–10% reply, higher than cold email; X cold DMs have only weak, unverified data (~3%). A ~10% reply rate on DMs is already at or above published averages, so the bigger lever is positive replies and conversion, not raw reply rate.

### Cited Findings
- Expandi (13.2M connection requests, 6.7M messages, 13,302 accounts, May 2025–Apr 2026): connection acceptance **28.5%**; connection-note reply **3.0%**; message reply **10.4%**; software senders **8.8%**; connection-note reply fell from **3.5% to 2.2%** over the year (−37% relative), while message reply held at 10–11%. [V] — [Expandi LinkedIn benchmarks](https://expandi.io/blog/linkedin-outreach-benchmarks)
- Belkins + Expandi (2025; 14,077 Belkins records + 15.1M Expandi contacts): average LinkedIn reply **~7%** (US ~6.0%, >8% "excellent"); C-level **7.0%**, founders/owners **6.4%**. **Personalized note vs no note: acceptance 25.3% vs 27.6%, but reply 8.2% vs 5.3% (+55%)** across 11.5M requests. Messenger campaigns to existing connections **12.2%** vs Builder 5.4%. [V] — [Belkins LinkedIn study](https://belkins.io/blog/linkedin-outreach-study)
- Hunter buyer survey: decision makers prefer **LinkedIn (50.5%) over email (25%)** as an outreach channel. [VS] — [Hunter](https://hunter.io/the-state-of-cold-email)
- X DMs: a podcast cites **1.1M+ Twitter DMs and 35,589 replies (~3%)** as the benchmark (data not shown; unverified). Tool vendors claim 5–15% for well-personalized DMs vs 1–3% broad. [S][V] — [Drippi podcast ep. 5](https://chartable.com/podcasts/the-outreach-podcast-by-drippiai/episodes/182657615-ep-5-reply-rates-what-you-should-be-aiming-for-with-twitter-dms); [Autotweet cold DM scripts](https://www.autotweet.io/scripts/cold-dms)
- X DM anecdotes: one founder went **2% → 18%** by making openers specific to the recipient's situation. [P] — [Indie Hackers](https://www.indiehackers.com/post/my-cold-outreach-went-from-2-to-18-reply-rate-heres-the-exact-framework-i-m-using-now-a53ecc486b)
- Replies ≠ calls: an operator notes 9% reply rates booking zero calls. [P] — [DEV Community](https://dev.to/snake_sun/why-9-reply-rates-still-book-zero-calls-the-b2b-funnel-gap-nobody-talks-about-3394)

### Inferences
- Messages to existing connections (12.2%) beat cold invites (5–8%), which supports warming people up (engaging with their posts) before a DM.
- Connection-note replies are falling year on year (Expandi), while post-connection messages hold — consistent with "connect first, message after acceptance."
- On X, the ~3% figure is unverified; anything near 10% is likely strong.

### Gaps
- No large, verified X/Twitter DM dataset found; no data on DM length or link effects on X.

---

## 7. Top 10 evidence-backed message rules that transfer to short DMs (each with its best supporting number)

### Takeaway
Ten rules, ordered by strength of evidence × size of effect. Nearly all numbers are vendor data; directions are consistent across vendors.

### Cited Findings
1. **Open with a real, specific trigger about them (their post, launch, activity) — say why them, why now.** Activity-based personalization **3x replies and meetings** (Gong, 30k+ emails, 2023) [V] — [Gong](https://www.gong.io/blog/4-data-backed-ways-to-increase-your-email-reply-rate-and-book-that-meeting). Supporting: explaining why the prospect was contacted lifted reply **9.8% → 18%** (Mailshake, n=206, 2026) [VC] — [Mailshake](https://mailshake.com/blog/cold-email-ab-test/).
2. **Don't pitch; name their problem in their words.** Pitching cuts replies **up to 57%** (Gong/30MPC, 28M+ emails, 2025) [V] — [Gong Labs](https://www.gong.io/resources/labs/does-cold-email-even-work-any-more-heres-what-the-data-says/). Buyers: **65%** say cold outreach fails for being too sales-focused (Hunter survey) [VS] — [Hunter](https://hunter.io/the-state-of-cold-email).
3. **Ask for interest or offer value, not a meeting.** Interest CTA is the top cold CTA; a specific-time ask converts only **15%** cold vs 37% in deals (Gong, 304,174 emails, pub. 2020) [V] — [Gong](https://www.gong.io/resources/labs/this-surprising-cold-email-cta-will-help-you-book-a-lot-more-meetings/). Offer-of-value CTAs beat meeting asks (Gong 2026) [V] — [Gong](https://www.gong.io/blog/do-execs-really-reply-to-cold-email-here-s-what-the-data-says).
4. **Keep it to 3–4 short sentences (well under 80–100 words).** Highest reply rates at **3–4 sentences, ≤100 words**; replies drop sharply above 100 words (Gong 2025/2026) [V] — [Gong Labs](https://www.gong.io/resources/labs/does-cold-email-even-work-any-more-heres-what-the-data-says/).
5. **Write at a 3rd–5th grade level, formatted for a phone screen.** **+67% replies** at 3rd–5th grade (Lavender, 28.3M emails) [S][V] — [Autobound/Lavender](https://www.autobound.ai/blog/how-writing-style-impacts-sales-email-performance); mobile-friendly formatting **+83%** (Lavender, 231,818 emails, 2026) [V] — [Lavender](https://lavender.ai/blog/5-takeaways-from-our-latest-cold-email-benchmark-report).
6. **Add one line of proof from a similar business.** Industry/peer-based personalization (similar-company examples, social proof) **+88% replies** (Gong 2023) [V] — [Gong](https://www.gong.io/blog/4-data-backed-ways-to-increase-your-email-reply-rate-and-book-that-meeting).
7. **One question at most — usually the CTA.** 0–1 questions = optimal reply rates; more questions lower replies (Lavender) [V] — [Lavender](https://lavender.ai/blog/cold-email-tone-tips).
8. **Send in small, tightly matched batches and hand-edit every message.** **6.2% vs 2.4%** reply for 21–50 vs 500+ recipients; manual edits **+18%** (5.2% vs 4.4%) (Hunter, 31M emails, 2025) [V] — [Hunter](https://hunter.io/the-state-of-cold-email). AI prompting alone adds only **+0.3 pp** on LinkedIn [V] — [Belkins](https://belkins.io/blog/linkedin-outreach-study).
9. **Warm the person up and message after connecting; a personal note beats a blank one for replies.** Messages to existing connections **12.2%** vs 5.4–7.9% for colder campaign types; personalized note **8.2% vs 5.3% reply (+55%)** though acceptance dips 27.6% → 25.3% (Belkins/Expandi, 2025) [V] — [Belkins LinkedIn](https://belkins.io/blog/linkedin-outreach-study). Connection-note replies fell **3.5% → 2.2%** in a year while post-connection messages held at ~10% (Expandi, 13.2M requests) [V] — [Expandi](https://expandi.io/blog/linkedin-outreach-benchmarks).
10. **Cut hype, ROI claims and guilt/curiosity bait; if you follow up at all, add new value.** ROI language **−15%** success; "thoughts?" **−20%** meetings; "I never heard back" **−14%** meetings (Gong, pub. 2021) [V] — [Gong](https://www.gong.io/blog/cold-email-stats). Follow-ups hold **42–59%** of email replies (Instantly 2025 data; Belkins 7.5M) [V] — [Instantly](https://instantly.ai/cold-email-benchmark-report-2026); [Belkins](https://belkins.io/blog/sales-follow-up-statistics); conversational follow-ups beat formal by **~30%** (Instantly) [V].

### Inferences
- For a low-ticket tool offering one free finding, rules 1, 2, 3 and 6 combine into a single DM shape: observation about them → the problem it implies (in their words) → one concrete finding as the value → "want the rest?" interest ask. Each piece has a measured lift behind it.
- A ~90% no-reply rate (≈10% reply) is at or above published LinkedIn averages (~6–10%) and far above the unverified X figure (~3%). The next gains are more likely in **positive-reply share** and **reply → paid conversion** than in raw reply rate; Gong's data shows some reply-raising phrases lower meetings.
- Rule 10's follow-up half conflicts with the house rule against re-DMing silent people; flagged for the founder (see section 5).

### Gaps
- None of these rules have been tested on X DMs at scale; transfer is by analogy from email and LinkedIn.
- No data on how a low price point ($19–29/month) changes response to cold messages; all big datasets are dominated by higher-ticket B2B sales.
