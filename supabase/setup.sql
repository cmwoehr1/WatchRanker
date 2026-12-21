-- Watch Journal: one-time database setup for Supabase.
-- Paste all of this into the Supabase SQL Editor and choose Run.
--
-- What it creates:
--   docs    every brand, watch and settings record, stored as JSON by path
--           (for example "brands/rolex" or "config/popularity")
--   owners  the accounts allowed to edit; everyone else can only read
--   photos  a public storage bucket for uploaded photos

-- Records -------------------------------------------------------------------
create table if not exists public.docs (
  path        text primary key,
  collection  text generated always as (split_part(path, '/', 1)) stored,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);
create index if not exists docs_collection_idx on public.docs (collection);

-- Who may edit ----------------------------------------------------------------
create table if not exists public.owners (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.owners where user_id = auth.uid());
$$;

-- Security rules: anyone can read, only owners can write --------------------
alter table public.docs enable row level security;
alter table public.owners enable row level security;

drop policy if exists "Anyone can read" on public.docs;
create policy "Anyone can read" on public.docs for select using (true);

drop policy if exists "Owners can add" on public.docs;
create policy "Owners can add" on public.docs for insert to authenticated with check (public.is_owner());

drop policy if exists "Owners can change" on public.docs;
create policy "Owners can change" on public.docs for update to authenticated using (public.is_owner()) with check (public.is_owner());

drop policy if exists "Owners can delete" on public.docs;
create policy "Owners can delete" on public.docs for delete to authenticated using (public.is_owner());

drop policy if exists "Owners can see themselves" on public.owners;
create policy "Owners can see themselves" on public.owners for select to authenticated using (user_id = auth.uid());

-- Live updates, so changes show up in other open tabs and devices ------------
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null;
end $$;

-- Photos ----------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

drop policy if exists "Owners can upload photos" on storage.objects;
create policy "Owners can upload photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and public.is_owner());

drop policy if exists "Owners can delete photos" on storage.objects;
create policy "Owners can delete photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and public.is_owner());

-- After you create your login (Authentication > Users > Add user), run this
-- line on its own to make that account the owner. It adds every existing user,
-- so run it while yours is the only account:
--
--   insert into public.owners (user_id) select id from auth.users on conflict do nothing;
