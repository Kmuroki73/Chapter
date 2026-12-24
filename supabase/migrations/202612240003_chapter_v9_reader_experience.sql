-- Chapter V9 reader experience: notifications and reading sessions.
create extension if not exists pgcrypto;
create table if not exists public.reader_notifications (
 id uuid primary key default gen_random_uuid(),
 recipient_id uuid not null references auth.users(id) on delete cascade,
 actor_id uuid references auth.users(id) on delete set null,
 kind text not null check(kind in ('follow','like','comment','club','challenge','trending','release','system')),
 title text not null, body text not null default '', target_url text,
 post_id uuid references public.posts(id) on delete cascade,
 read_at timestamptz, created_at timestamptz not null default now()
);
create index if not exists reader_notifications_inbox_idx on public.reader_notifications(recipient_id,created_at desc);
alter table public.reader_notifications enable row level security;
drop policy if exists "reader notifications own read" on public.reader_notifications;
create policy "reader notifications own read" on public.reader_notifications for select to authenticated using((select auth.uid())=recipient_id);
drop policy if exists "reader notifications own update" on public.reader_notifications;
create policy "reader notifications own update" on public.reader_notifications for update to authenticated using((select auth.uid())=recipient_id) with check((select auth.uid())=recipient_id);
grant select,update on public.reader_notifications to authenticated;
create table if not exists public.reading_sessions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 book_title text, work_key text,
 duration_seconds integer not null default 0 check(duration_seconds between 0 and 86400),
 started_at timestamptz not null default now(), ended_at timestamptz
);
create index if not exists reading_sessions_user_started_idx on public.reading_sessions(user_id,started_at desc);
alter table public.reading_sessions enable row level security;
drop policy if exists "reader sessions own read" on public.reading_sessions;
create policy "reader sessions own read" on public.reading_sessions for select to authenticated using((select auth.uid())=user_id);
drop policy if exists "reader sessions own insert" on public.reading_sessions;
create policy "reader sessions own insert" on public.reading_sessions for insert to authenticated with check((select auth.uid())=user_id);
drop policy if exists "reader sessions own update" on public.reading_sessions;
create policy "reader sessions own update" on public.reading_sessions for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
grant select,insert,update on public.reading_sessions to authenticated;
