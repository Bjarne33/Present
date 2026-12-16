create table public.statuses (
  user_id uuid primary key references public.profiles (id),
  state text not null default 'awake' check (state in ('awake', 'asleep')),
  mood_emoji text check (char_length(mood_emoji) <= 16),
  mood_text text check (char_length(mood_text) <= 80),
  updated_at timestamptz not null default now()
);

alter table public.statuses enable row level security;

revoke all on table public.statuses from anon, authenticated;
grant select, insert, update on table public.statuses to authenticated;

create policy "Signed-in users can read statuses"
  on public.statuses for select
  to authenticated
  using (true);

create policy "Users can create their own status"
  on public.statuses for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own status"
  on public.statuses for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- The server clock decides updated_at, so a phone with a wrong clock cannot skew it.
create function public.set_updated_at()
  returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from public, anon, authenticated;

create trigger statuses_set_updated_at
  before insert or update on public.statuses
  for each row execute function public.set_updated_at();
