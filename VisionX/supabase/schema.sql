-- Vision X schema. Run in Supabase: SQL Editor > New query > paste > Run.
create table public.profiles(
  id uuid primary key references auth.users on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null,
  bio text not null default '' check (char_length(bio) <= 300),
  status text not null default 'online' check (status in ('online','away','dnd','offline')),
  avatar_url text,
  settings jsonb not null default '{}',
  created_at timestamptz not null default now());

create table public.friendships(
  id bigint generated always as identity primary key,
  requester uuid not null constraint friendships_requester_fkey references public.profiles on delete cascade,
  addressee uuid not null constraint friendships_addressee_fkey references public.profiles on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  check (requester <> addressee));
create unique index friendships_pair on public.friendships (least(requester,addressee), greatest(requester,addressee));

create table public.messages(
  id bigint generated always as identity primary key,
  sender_id uuid not null references public.profiles on delete cascade,
  recipient_id uuid not null references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz);
create index messages_recipient on public.messages (recipient_id, created_at);

-- Auto-create a profile on sign-up (username/display_name come from sign-up metadata)
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, username, display_name)
  values (new.id, lower(new.raw_user_meta_data->>'username'),
          coalesce(nullif(new.raw_user_meta_data->>'display_name',''), new.raw_user_meta_data->>'username'));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Row-level security
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.messages enable row level security;

create policy "profiles: signed-in can read" on public.profiles for select to authenticated using (true);
create policy "profiles: update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "friendships: see own" on public.friendships for select to authenticated using (auth.uid() in (requester, addressee));
create policy "friendships: send request" on public.friendships for insert to authenticated with check (requester = auth.uid() and status = 'pending');
create policy "friendships: accept" on public.friendships for update to authenticated using (addressee = auth.uid()) with check (addressee = auth.uid() and status = 'accepted');
create policy "friendships: decline/cancel/remove" on public.friendships for delete to authenticated using (auth.uid() in (requester, addressee));

create policy "messages: read own" on public.messages for select to authenticated using (auth.uid() in (sender_id, recipient_id));
create policy "messages: send to friends only" on public.messages for insert to authenticated with check (
  sender_id = auth.uid() and exists (select 1 from public.friendships f where f.status = 'accepted'
    and least(f.requester,f.addressee) = least(sender_id,recipient_id)
    and greatest(f.requester,f.addressee) = greatest(sender_id,recipient_id)));
create policy "messages: mark read" on public.messages for update to authenticated using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());
revoke update on public.messages from authenticated;
grant update (read_at) on public.messages to authenticated;

-- Realtime
alter publication supabase_realtime add table public.profiles, public.friendships, public.messages;

-- Avatars (public bucket; each user can only write inside their own folder)
insert into storage.buckets (id, name, public) values ('avatars','avatars',true) on conflict do nothing;
create policy "avatars: public read" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatars: upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
