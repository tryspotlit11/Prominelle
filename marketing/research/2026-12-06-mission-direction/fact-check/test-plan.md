# 14-day test: "What AI gets wrong about you" (7–20 Dec 2026)

**Founder direction (chat, 6 Dec 2026):** start the test.
**What we are testing:** will people pay when we show them a real, checked wrong fact that ChatGPT tells their buyers, the page it came from, and a fix with a receipt?
**Status:** Started 6 Dec. The pilot is done; the full check of ~45 businesses is next. No messages have been sent for this test yet.

## Two bets

| Bet | Who | Offer | Pass | Kill |
|---|---|---|---|---|
| H1 | Small SaaS / online businesses whose pricing or product changed in 2025–26 | The exact wrong sentence + live-site fact + ChatGPT's source, then Spotlit Pro at the $19 founding price; we do the first fix with them and send a receipt when ChatGPT gets it right | 3 or more of the ~50 contacted pay by 20 Dec | Fewer than 3 pay |
| H2 | South Asian freelancers and small agencies who sell GEO/AEO to US, UK and Gulf clients | A branded "AI receipt" report they can hand to a client (real ChatGPT answers, date, runs, sources) | 5 or more of 20–30 contacted pay by 20 Dec | Fewer than 5 pay; then stay with H1 |

H2 needs a founder decision first: the price ($9–12 a month or ~PKR 3,000, about 3 client brands) and a Polar product for it. Until then, H2 is sounding out only.

## Steps

1. **Check:** run `node scripts/fact-check-test.mjs <input.json> <output.json>`. For each business it asks the real ChatGPT app 2 buyer questions (price, "what is it"), reads the live homepage, pricing page and the business's own pages that ChatGPT cited, and lists only clear contradictions.
2. **Verify by hand:** Claude opens the live page and confirms every error before it is used. Drop anything that is not clearly wrong: tiny number differences, sale prices, or features the site does not mention.
3. **Message:** follow [outreach v7 §0.5](../../2026-11-29-outreach-system-v7/system.md) pace and caps. LinkedIn: 10 DMs a day. X: 3 a day while the spam label is on. No link and no "free" on X until they reply.
4. **On a yes:** send the receipt (screenshot of ChatGPT's answer + the live page + the cited source), the fix in one line, and the $19 founding checkout.
5. **Fix and prove:** after the fix, re-check 5 runs over 7 days. "Fixed" means right in at least 4 of 5 runs. Report it as "coincided with the fix", never "caused".
6. **Log:** each contact goes in `docs/tracking/outreach-log.csv` with the tag `factcheck-test`; numbers go in the marketing tracker; the verdict goes in MARKETING_CONTEXT.

## Message (3 short lines, sent together; change the words for each person)

1. Hi {first}, I asked ChatGPT how much {Brand} costs. It said "{wrong fact}". Your site says {right fact}.
2. It points to {source page} for this, so buyers who ask ChatGPT see the wrong {price / plan} first.
3. Want the screenshot and the fix? I can help fix it and show you when ChatGPT gets it right.

**After a yes:** "Here it is: {receipt}. The fix: {one line}. If you want us to watch it every week and send a receipt when ChatGPT corrects it, it's $19/mo at our founding price: {checkout}."

## Pilot (6 Dec 2026, 6 businesses, 12 real ChatGPT answers, natural search, US)

| Business | Result |
|---|---|
| EventKoi | **Real, high-severity pricing error, checked by hand.** ChatGPT: "Pro – 5 Sites $199/year", "Pro – 50 Sites $449/year". Live site: 1 site $99, 3 sites $129, 10 sites $249, 100 sites $999. ChatGPT cited eventkoi.com/pricing itself. |
| JustClip | "15 models" vs site "16": too small to use |
| CareerOwl | False positive: ChatGPT was right; the checker had not read the cited tools pages. The script was fixed to read them |
| Spotlit, DiskMate, Minilytics | No contradictions (Minilytics site is JavaScript-only, so it could not be read) |

## Batch 1 (6 Dec 2026, stopped after 16 of 42 businesses)

- 16 businesses checked; many questions got only 1 of 2 answers (Bright Data failures).
- **1 possible high-severity error:** BigMailer. ChatGPT said "paid plans start at $30/month" and cited bigmailer.io/help; our checker read "$20/mo" on the site. **Not verified by hand**, because the live pricing page is JavaScript-only.
- Tability and Noloco: wording nitpicks, not real errors. The other 13: no contradictions.
- **Running total: 22 businesses → 1 verified pricing error (EventKoi) + 1 unverified (BigMailer), about 1 in 10.**
- **What this means:** wrong facts are real but not common enough to be the whole mission. The truth receipt becomes one of three receipts (see research notes §7). The remaining 26 businesses can be run later with the same input file.

**Lesson (pilot):** about 1 clear error in 6 businesses. That fits the studies (pricing is the most-wrong fact; small firms are worse off; about half of errors cite the brand's own site), but our sample is tiny. The full run will show the real rate.
