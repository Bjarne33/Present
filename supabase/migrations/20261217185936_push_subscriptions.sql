create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id),
  endpoint text not null unique check (endpoint like 'https://%'),
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  last_success_at timestamptz
);

create index push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;

revoke all on table public.push_subscriptions from anon, authenticated;
grant select, delete on table public.push_subscriptions to authenticated;
grant insert (endpoint, p256dh, auth, last_seen_at) on table public.push_subscriptions to authenticated;
grant update (endpoint, p256dh, auth, last_seen_at) on table public.push_subscriptions to authenticated;

create policy "Users can read their own push subscriptions"
  on public.push_subscriptions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own push subscriptions"
  on public.push_subscriptions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own push subscriptions"
  on public.push_subscriptions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own push subscriptions"
  on public.push_subscriptions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- The send-push Edge Function reads these as service_role; newer projects no longer grant that by default.
grant select on table public.profiles, public.homes, public.fridge_notes to service_role;
grant select, update, delete on table public.push_subscriptions to service_role;

create extension if not exists pg_net with schema extensions;

create schema if not exists private;
revoke all on schema private from public;

-- Runs as its owner so it can read the Vault secrets; until they exist, inserts succeed without a push.
create function private.request_push()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $$
declare
  project_url text;
  push_key text;
begin
  select decrypted_secret into project_url
    from vault.decrypted_secrets where name = 'project_url';
  select decrypted_secret into push_key
    from vault.decrypted_secrets where name = 'push_secret_key';

  if project_url is null or push_key is null then
    raise warning 'Push is not configured: Vault secrets project_url and push_secret_key are missing';
    return new;
  end if;

  perform net.http_post(
    url := project_url || '/functions/v1/send-push',
    body := jsonb_build_object('table', tg_table_name, 'record', to_jsonb(new)),
    headers := jsonb_build_object('Content-Type', 'application/json', 'apikey', push_key),
    timeout_milliseconds := 5000
  );
  return new;
end;
$$;

revoke execute on function private.request_push() from public, anon, authenticated;

create trigger fridge_notes_request_push
  after insert on public.fridge_notes
  for each row execute function private.request_push();
