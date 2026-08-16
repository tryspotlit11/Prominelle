alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_first_name text;
  user_last_name text;
  user_full_name text;
begin
  user_first_name := nullif(trim(coalesce(new.raw_user_meta_data ->> 'first_name', new.raw_user_meta_data ->> 'given_name', '')), '');
  user_last_name := nullif(trim(coalesce(new.raw_user_meta_data ->> 'last_name', new.raw_user_meta_data ->> 'family_name', '')), '');
  user_full_name := nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '');

  if user_full_name is null then
    user_full_name := nullif(trim(concat_ws(' ', user_first_name, user_last_name)), '');
  end if;

  insert into public.profiles (id, email, first_name, last_name, full_name)
  values (new.id, new.email, user_first_name, user_last_name, coalesce(user_full_name, new.email))
  on conflict (id) do update
  set email = excluded.email,
      first_name = coalesce(excluded.first_name, public.profiles.first_name),
      last_name = coalesce(excluded.last_name, public.profiles.last_name),
      full_name = coalesce(excluded.full_name, public.profiles.full_name, excluded.email);

  return new;
end;
$$;

update public.profiles as profiles
set first_name = coalesce(
      nullif(trim(auth_user.raw_user_meta_data ->> 'first_name'), ''),
      nullif(trim(auth_user.raw_user_meta_data ->> 'given_name'), ''),
      profiles.first_name
    ),
    last_name = coalesce(
      nullif(trim(auth_user.raw_user_meta_data ->> 'last_name'), ''),
      nullif(trim(auth_user.raw_user_meta_data ->> 'family_name'), ''),
      profiles.last_name
    ),
    full_name = coalesce(
      nullif(trim(auth_user.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(concat_ws(
        ' ',
        nullif(trim(auth_user.raw_user_meta_data ->> 'first_name'), ''),
        nullif(trim(auth_user.raw_user_meta_data ->> 'last_name'), '')
      )), ''),
      nullif(trim(concat_ws(
        ' ',
        nullif(trim(auth_user.raw_user_meta_data ->> 'given_name'), ''),
        nullif(trim(auth_user.raw_user_meta_data ->> 'family_name'), '')
      )), ''),
      profiles.full_name,
      profiles.email
    )
from auth.users as auth_user
where auth_user.id = profiles.id;
