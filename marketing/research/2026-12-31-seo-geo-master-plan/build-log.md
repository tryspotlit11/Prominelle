# Build log: SEO and GEO master plan

31 December 2026. All of this is **built in the code, NOT committed, NOT live**.
Founder's words behind it (31 Dec): the plan was too thin, he expected many different concrete things; fix the 10 list pages, update old and compare pages, then build every new idea.

## Built

| What | Where | Why |
|---|---|---|
| 10 list pages no longer put us first by default | `lib/guides/*-alternatives.ts` and other lists; `orderNote` in `lib/guides/tools.ts` | Self-first lists are what Google's spam rules warn about and readers do not believe |
| Compare: AIclicks, LLMrefs, Profound, ChatGPT Business Hub rewritten; hub page updated | `lib/guides/compare-*.ts`, `app/compare/page.tsx` | Old template pages, outdated |
| 4 older guides updated with our own data | how-ai-picks-brands, mentions-vs-citations, check-if-chatgpt-recommends-your-saas, get-on-the-pages-ai-cites | Old and general |
| Claim your business on ChatGPT (guide) | `/blog/claim-your-business-on-chatgpt` | Search demand up more than 4 times (Trends) |
| Profound pricing (guide) | `/blog/profound-pricing` | $399/$499 still quoted everywhere; plans ended September 2026 |
| Study: who ChatGPT names first, with CSV | `/research/chatgpt-first-pick`, `lib/shortlists/first-pick.ts` | Quotable data nobody else has |
| "What changed between answers" on all 17 Shortlists | `app/shortlists/[slug]/page.tsx` | New answers show up here by themselves |
| AI visibility cost calculator, 16 tools | `/tools/ai-visibility-cost-calculator`, `lib/calc/visibility.ts` | Buyers compare prices; order is price only, ours last in a tie |
| SaaS payment fee calculator, also inside 2 Shortlists | `/tools/saas-payment-fee-calculator`, `lib/calc/fees.ts` | The billing Shortlist is our best page in Google (position 10.6) |
| Buyer question finder | `/tools/buyer-question-finder`, `lib/question-finder.ts` | Useful before sign-up, no ChatGPT cost |
| Instant look in saved ChatGPT answers | `/tools/chatgpt-visibility-checker#instant` | A real result with no account and no wait |
| Claude skill (free file and ZIP) | `/tools/claude-seo-skill`, `public/skills/` | "claude seo" is searched more than "ai visibility tool" (Trends) |
| MCP page | `/product/mcp` | The connector had no public page |

## Numbers and facts (evidence type)

- **Own data, 88 answers, 17 categories, 15 to 26 Dec, US, logged out:** the first-named tool changed in 10 of 17 categories. 61 of 145 tools were only in some answers. In 497 of 561 mentions (89%) the tool's own site was also linked or read. "Named first" is not "recommended most".
- **Payment fees, read on the vendors' pages 31 Dec:** Stripe 2.9% + 30c, Billing 0.7%, Managed Payments 3.5% on top (and Billing is charged separately), Paddle 5% + 50c, Creem 3.9% + 40c with no foreign-card fee, Polar 5% + 50c free plan and +1.5% foreign cards, Dodo 4% + 40c, +0.5% subscriptions, +1.5% foreign. At $10,000 a month and $50 a payment, US cards: Stripe with Billing $420, Creem $470, Polar $480, Dodo $530, Paddle $600.
- **AI visibility prices re-read 31 Dec:** Peec $95/$245/$495 with 3 apps, Claude only on Enterprise. AthenaHQ $295 for 3,600 credits. Promptmonitor $39/$79/$149, no AI Mode listed. OtterlyAI and ZipTie prices in the calculator are our estimates.
- **Where we lose on price (own calculator):** 50 questions daily in three apps: ZipTie about $43, SE Visible $89, Peec $95, us $99.
- **Google page one, one reading, US, 31 Dec:** open to small sites: customer success for SaaS, accounting for SaaS startups, live chat for SaaS, "chatgpt business hub claim your business". Hard: scheduling, transactional email.

## Could not do

- **New ChatGPT answers for the Shortlists:** `api.brightdata.com` does not resolve through the home router (192.168.1.1), 30 of 30 asks failed. So no re-run and no new Shortlist topics. Next topics when it works: knowledge base, customer success, accounting for SaaS startups, live chat. New answers must be read by hand into `checked.ts`.
- **Real AI search queries through Gemini:** normal calls work, Google Search grounding returns 429 (no quota). The question finder uses Google's suggestion box instead and says so.
- **GitHub copy of the Claude skill, directories, messages to companies:** need the founder's yes.

## Checks

- Production build passes: 250 pages. 101 sitemap pages return 200, 198 internal links with none broken, 322 images load, no sideways scroll on the phone and desktop pages checked, no page errors.
- **The PC is failing (Observed in the Windows log):** the processor (i9-14900HX) reports "internal parity error" on core 0 and TLB errors; Chrome, Defender, Windows Update and Node crash. The build crashed 6 of 6 times on all cores and passed when kept off the first 10 threads (processor affinity `0xFC00`, `NEXT_DIST_DIR=.next-prod`). Not a code problem. Back the work up.

## Keep it fresh

- Monthly: read the prices in `lib/calc/visibility.ts` and `lib/calc/fees.ts` again, and change the dates.
- After editing `public/skills/ai-visibility-audit/SKILL.md`, make the ZIP again.
