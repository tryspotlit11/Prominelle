-- 029: three AIs and extra countries (21 Dec 2026)
--
-- scans.views: the same questions answered by Google AI Mode and Gemini,
-- and by all three AIs in a brand's extra countries. The main columns
-- (questions, score …) stay ChatGPT in the brand's main country, so every
-- older reader keeps working. Shape: [{ engine, country, score,
-- questions: QuestionData[] }].
--
-- clients.extra_countries: countries checked besides the brand's main one
-- (lowercase ISO-2). Growth only (lib/plans.ts: one brand in one country
-- is one tracked place).

alter table public.scans add column if not exists views jsonb;
alter table public.clients add column if not exists extra_countries text[] not null default '{}';
