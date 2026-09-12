-- Part 6.5: White-label branding for Team-plan agencies.
-- Scoped to name/logo/colour — no custom domains.

alter table public.profiles
  add column if not exists whitelabel_name  text,
  add column if not exists whitelabel_logo  text,
  add column if not exists whitelabel_color text;
