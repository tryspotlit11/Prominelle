-- Spotlit v23: Content v2 (RadarKit-level flow).
--
-- Two new steps between research and the outline:
--   sources    the person picks the pages to learn from (cited by ChatGPT,
--              cited for related questions, or their own URLs)
--   outlining  terms/topics/entities are read from those pages and the
--              outline is planned
-- and a public bucket for article images (AI images, covers, uploads,
-- copied free photos), so an exported page shows them anywhere.

alter table public.content_pieces drop constraint if exists content_pieces_stage_check;
alter table public.content_pieces
  add constraint content_pieces_stage_check
  check (stage in ('researching', 'sources', 'outlining', 'outline', 'writing', 'ready', 'failed'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('content-images', 'content-images', true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
