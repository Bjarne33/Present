create table public.fridge_notes (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes (id),
  author_id uuid not null default auth.uid() references public.profiles (id),
  body text not null check (char_length(btrim(body)) between 1 and 200),
  color text not null default 'yellow'
    check (color in ('yellow', 'pink', 'blue', 'green')),
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  taken_down_at timestamptz
);

create index fridge_notes_home_id_idx on public.fridge_notes (home_id)
  where taken_down_at is null;

alter table public.fridge_notes enable row level security;

revoke all on table public.fridge_notes from anon, authenticated;
grant select on table public.fridge_notes to authenticated;
grant insert (home_id, body, color) on table public.fridge_notes to authenticated;
grant update (body, color, taken_down_at) on table public.fridge_notes to authenticated;

create policy "Signed-in users can read fridge notes"
  on public.fridge_notes for select
  to authenticated
  using (true);

create policy "Users can write notes on any fridge as themselves"
  on public.fridge_notes for insert
  to authenticated
  with check ((select auth.uid()) = author_id);

-- Both users may update any note; the trigger below limits what a non-author can change.
create policy "Signed-in users can update fridge notes"
  on public.fridge_notes for update
  to authenticated
  using (true)
  with check (true);

create function public.guard_fridge_note_update()
  returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  if old.taken_down_at is not null then
    raise exception 'This note has been taken down' using errcode = '42501';
  end if;

  if (new.body, new.color) is distinct from (old.body, old.color) then
    if old.author_id is distinct from (select auth.uid()) then
      raise exception 'Only the author can edit a note' using errcode = '42501';
    end if;
    new.edited_at = now();
  end if;

  if new.taken_down_at is not null then
    new.taken_down_at = now();
  end if;

  return new;
end;
$$;

revoke execute on function public.guard_fridge_note_update() from public, anon, authenticated;

create trigger fridge_notes_guard_update
  before update on public.fridge_notes
  for each row execute function public.guard_fridge_note_update();
