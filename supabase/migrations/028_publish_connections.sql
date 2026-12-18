-- Improve · Content → publish (18 Dec 2026). Send a finished article to
-- the founder's own CMS as a DRAFT (WordPress, Ghost, Webflow, Shopify,
-- or any tool through a webhook). The founder presses Publish there.
-- The secret (app password, admin key, token, webhook signing secret) is
-- encrypted by the server (AES-256-GCM) and never sent to the browser.
create table if not exists public.publish_connections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('wordpress', 'ghost', 'webflow', 'shopify', 'webhook')),
  label text not null default '',
  site_url text not null,
  config jsonb not null default '{}'::jsonb,
  secret text not null default '',
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
create index if not exists publish_connections_owner_idx on public.publish_connections (owner_id);
alter table public.publish_connections enable row level security;
grant select, insert, update, delete on public.publish_connections to service_role;
