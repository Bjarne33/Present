-- Photo notes on the pinboard: same table as text notes, with the photo's metadata and no text.

alter table public.fridge_notes
  add column kind text not null default 'text' check (kind in ('text', 'photo')),
  add column storage_path text unique,
  add column mime_type text,
  add column size_bytes integer,
  add column width integer,
  add column height integer;

alter table public.fridge_notes alter column body drop not null;
alter table public.fridge_notes drop constraint fridge_notes_body_check;

alter table public.fridge_notes add constraint fridge_notes_content_check check (
  (
    kind = 'text'
    and body is not null
    and char_length(btrim(body)) between 1 and 200
    and storage_path is null
    and mime_type is null
    and size_bytes is null
    and width is null
    and height is null
  )
  or (
    kind = 'photo'
    and body is null
    -- The photo must sit in the author's own folder, e.g. <author_id>/<uuid>.jpg.
    and storage_path like author_id::text || '/%.jpg'
    and mime_type = 'image/jpeg'
    and size_bytes between 1 and 5242880
    and width between 1 and 2048
    and height between 1 and 2048
  )
);

grant insert (kind, storage_path, mime_type, size_bytes, width, height)
  on table public.fridge_notes to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fridge-photos', 'fridge-photos', false, 5242880, array['image/jpeg'])
on conflict (id) do nothing;

create policy "Signed-in users can view pinboard photos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'fridge-photos');

create policy "Users can upload pinboard photos to their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'fridge-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

-- Either user may delete a photo once no note on the board still shows it (taken down, or a failed post).
create policy "Users can delete pinboard photos that are no longer pinned"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'fridge-photos'
    and not exists (
      select 1 from public.fridge_notes as note
      where note.storage_path = storage.objects.name
        and note.taken_down_at is null
    )
  );
