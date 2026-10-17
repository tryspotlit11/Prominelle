-- Spotlit v22: Content — pages written to win one tracked question.
--
-- A piece starts from a prompt the brand tracks (not a blank keyword): the
-- engine reads ChatGPT's real answers to it, the pages those answers cite,
-- and the searches ChatGPT ran, then plans an outline, writes the page and
-- scores it. After the person publishes it and saves the live URL, later
-- scans show whether ChatGPT now names the brand or cites the page.
--
--   stage    researching → outline → writing → ready (or failed)
--   status   draft | published
--   research what the engine learned (cited pages, facts with sources,
--            follow-up searches, rivals); kept so the editor can show it
--   versions the last bodies before each AI or manual change (undo)

create table if not exists public.content_pieces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  client_id uuid references public.clients (id) on delete set null,
  domain text not null,
  mode text not null default 'write' check (mode in ('write', 'optimize')),
  prompt text not null,
  prompt_key text,
  keyword text not null,
  format text not null,
  settings jsonb not null default '{}'::jsonb,
  stage text not null default 'researching'
    check (stage in ('researching', 'outline', 'writing', 'ready', 'failed')),
  research jsonb,
  outline jsonb,
  title text,
  body text,
  meta jsonb,
  faq jsonb,
  versions jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_url text,
  published_at timestamptz,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists content_pieces_owner_idx on public.content_pieces (owner_id, created_at desc);
create index if not exists content_pieces_client_idx on public.content_pieces (client_id);

drop trigger if exists set_content_pieces_updated_at on public.content_pieces;
create trigger set_content_pieces_updated_at
before update on public.content_pieces
for each row
execute procedure public.set_current_timestamp_updated_at();

alter table public.content_pieces enable row level security;

drop policy if exists content_owner_select on public.content_pieces;
drop policy if exists content_owner_insert on public.content_pieces;
drop policy if exists content_owner_update on public.content_pieces;
drop policy if exists content_owner_delete on public.content_pieces;
create policy content_owner_select on public.content_pieces for select using ((select auth.uid()) = owner_id);
create policy content_owner_insert on public.content_pieces for insert with check ((select auth.uid()) = owner_id);
create policy content_owner_update on public.content_pieces for update using ((select auth.uid()) = owner_id);
create policy content_owner_delete on public.content_pieces for delete using ((select auth.uid()) = owner_id);
