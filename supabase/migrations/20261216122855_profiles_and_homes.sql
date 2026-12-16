-- No "on delete cascade" anywhere: deleting a user must fail rather than silently delete shared data.

create table public.profiles (
  id uuid primary key references auth.users (id),
  display_name text not null,
  color text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  timezone text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Default table privileges differ between Supabase projects, so set them explicitly.
revoke all on table public.profiles from anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;

create policy "Signed-in users can read profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can create their own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create table public.homes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles (id),
  name text not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  timezone text not null,
  art_key text not null,
  created_at timestamptz not null default now()
);

alter table public.homes enable row level security;

revoke all on table public.homes from anon, authenticated;
grant select, insert, update, delete on table public.homes to authenticated;

create policy "Signed-in users can read homes"
  on public.homes for select
  to authenticated
  using (true);

create policy "Users can create their own home"
  on public.homes for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Users can update their own home"
  on public.homes for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Users can delete their own home"
  on public.homes for delete
  to authenticated
  using ((select auth.uid()) = owner_id);
