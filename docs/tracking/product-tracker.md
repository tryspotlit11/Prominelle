# Product tracker: are we building the right things?

The numbers and signals behind [PRODUCT_CONTEXT §0](../context/PRODUCT_CONTEXT.md). Decisions and lessons go there, not here.

**How to use**
- Before building, add a row to the feature log (why, how we'll know, check date). If the row fails the 80/20 build rule in PRODUCT_CONTEXT §0, park it instead.
- Any tab that hears from a real user adds a row to the customer signals log.
- The Review tab fills the weekly numbers every Friday and marks each feature row: **worked**, **didn't work**, or **not enough data**.

## Feature log

| # | Date | Feature / change | Why (customer signal) | How we'll know it worked | Check on | Status | Result |
|---|---|---|---|---|---|---|---|
| P1 | 26 Oct | Record where each sign-up came from (ref/UTM saved at sign-up) | We cannot tell which channel brings users: the code captures no source (Observed 26 Oct) | Share of new sign-ups with a known source | 6 Nov | Proposed, founder decides | — |
| P2 | 26 Oct → 9 Nov | Public read-only **share link** for one scan's report (`/s/<token>`, "Share report" on the Overview, preview image, $19 founding button) | Outreach without screenshots or live replies: the founder works ~00:00–03:00 PKT and the screenshot process was too slow (9 Nov). Marketing plan: HubSpot Website Grader grew this way | Replies and scans that come from shared links: `report_shares.views` per link, sign-ups/scans via `/scan?ref=share` (needs P1 to record the ref), Pro checkouts after a link was opened | 20 Nov | Built 9 Nov; table applied in Supabase; tested in dev with the SEO Optimizers scan (link made, opened signed out, answer window, preview image, turn off → 404, open count); **live 9 Nov** (commit 4ab10b7), checked on tryspotlit.com | — |
| P4 | 12 Nov | Strip list numbers from brand names ("1. First Page Sage", "4. Graphite", "1") in new scans and when reports/share pages read old scans | GetBorvis share link (9 Nov scan) showed First Page Sage twice and a brand "1"; prospects get these links in DMs | Re-open that share link: each brand once, no "1"; no numbered-prefix brands in the next 5 scans | 19 Nov | Built (type check clean), not committed or deployed | Unknown |
| P5 | 12 Nov | Google Analytics 4 tag on every page (`G-4LCJJDE4K9`; Consent Mode: EEA/UK/CH denied by default) | We cannot see visitors or where they come from (no analytics in the code, 12 Nov) | GA4 Realtime shows visits after deploy; Traffic acquisition lists LinkedIn and X | 19 Nov | **Live 12 Nov** (commit beea2ea); hit seen on tryspotlit.com | — |
| P3 | 24 Oct | Pro checkout with $19 founding price (built, live) | Needed before anyone can pay | Checkouts started → paid → refunds | Weekly | Live; the founder's real purchase + refund test not done | — |
| P6 | 14 Dec | Contact lookup and one-click outreach in This week | The founder hit a dead end when the draft had no email or needed another app to send | Public contact found or usable contact page shown; one authorized click sends one email and records it | 18 Dec | Signed-in local Surfer draft populated and saved its contact; SMTP test pending | Send and outreach outcome unknown |
| P7 | 14 Dec | Delete a brand from Manage brands | Founder couldn't remove brands they no longer work on and asked for an in-app confirmation | A test brand disappears from the switcher and tracking stops; another brand stays accessible | 18 Dec | Migration applied; SQL checks passed; in-app confirmation and Cancel verified locally | Actual deletion through UI untested |
| P8 | 14 Dec | Recover from malformed Content outlines | The Peec alternatives draft showed a JSON error after choosing sources | Existing draft reaches the outline with all 6 selected sources | 18 Dec | Built and verified locally | Peec draft reached the editor with 14 outline sections and 6 selected sources |
| P9 | 14 Dec | Verify article URL and start its linked Improve move | The editor showed Live for an unpublished Peec alternatives URL | A wrong URL leaves tracking idle; the actual URL starts the original receipt with a frozen baseline | 18 Dec | Deployed; checked the public article, rejected the old 404 and verified the receipt | Original Peec move measuring, 0 of 3 before, after pending |
| P10 | 30 Dec | Publish to the same ten apps as Outrank, plus GitHub, with easier connect | Founder request; no customer has asked yet | Someone connects without help and a draft arrives in their app | 13 Jan | Built; 18 of 18 simulated checks pass; migration 033 applied 30 Dec | No real account tested yet |
| P11 | 31 Dec | Name founders, marketers and small marketing teams on the site | Founder direction; no customer signal yet | Free scans per visitor before and after deploy | 14 days after deploy | Built, not live | Unknown |
| P12 | 31 Dec | "Approve once": weekly article placed in the site by itself, one Approve button publishes it; opt-in auto-publish later | Founder direction (people hate manual work); 0 of 9 scanning sign-ups since 27 Oct scanned on a second day | Sign-ups who come back in week 2; articles published per account | Set when built | Proposed, founder decides | — |

## Parked (failed the build rule for now)

| Date | Idea | Why parked | Revisit when |
|---|---|---|---|

## Customer signals log

Real users only. No personal emails or phone numbers.

| Date | Who (brand / agency) | Source (outreach, email, in-app) | What they said or did | Where they got stuck | Asked for | Action taken |
|---|---|---|---|---|---|---|

## Weekly product numbers

| Week | Dates | New sign-ups | First scan done | Came back (2nd visit or scan) | Pro checkouts started | Paid (new) | Refunds | Bugs / errors seen |
|---|---|---|---|---|---|---|---|---|
| Baseline | 24–26 Oct | 0 | 1 (one user) | ? | ? | 0 confirmed | 0 | ? |
| W1 | 27–30 Oct | | | | | | | |
| W2 | 31 Oct – 6 Nov | | | | | | | |
| W3 | 7–13 Nov | | | | | | | |
| W4 | 14–20 Nov | | | | | | | |
| W5 | 21–25 Nov | | | | | | | |
| Dec | 1–31 Dec | 5 (all 1–4 Dec) | 5 | 0 scanned on a second day | ? | not checked in Polar | ? | ? |

Baseline note (Supabase, 26 Oct): 5 accounts in total, all created before launch (founder/test). 2 profiles are marked `pro`, which is not proof of payment. Check Polar for real orders.

**Numbers query** (Supabase project "Spotlit Project"; change the date to the start of the week; exclude the founder's own accounts):

```sql
select
 (select count(*) from auth.users where created_at >= '2026-10-27') as new_signups,
 (select count(*) from public.scans where created_at >= '2026-10-27') as scans,
 (select count(distinct user_id) from public.scans where created_at >= '2026-10-27') as scanning_users;
```

## Weekly product review

Copy this block for each review, newest at the top.

```
### Week N product review (date)
- Where did users stop? (sign-up → scan → report → Pro)
- What did 2+ users ask for?
- Did last week's build move its number?
- What will we NOT build this week?
- Founder decided:
- Updated in PRODUCT_CONTEXT: §0 / §9 / decision history
```
