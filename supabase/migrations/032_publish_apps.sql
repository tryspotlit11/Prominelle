-- Publishing: allow Framer, HubSpot, GitHub and Notion (30 Dec 2026).
-- Only widens the list of allowed kinds; existing rows are untouched.
alter table public.publish_connections drop constraint if exists publish_connections_kind_check;
alter table public.publish_connections add constraint publish_connections_kind_check
  check (kind in ('wordpress', 'ghost', 'webflow', 'shopify', 'webhook', 'framer', 'hubspot', 'github', 'notion'));
