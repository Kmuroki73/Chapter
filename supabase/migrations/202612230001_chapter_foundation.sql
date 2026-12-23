-- Chapter authenticated reader experience (applied to project zojyxehbmbtpppukyqqu)
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default 'Reader', username text unique, avatar_url text,
 bio text not null default '' check (char_length(bio)<=500),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.shelf_items (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 source_key text not null, title text not null, author text not null default 'Author not listed', cover_url text,
 status text not null default 'Want to read' check (status in ('Want to read','Currently reading','Finished','Paused','Did not finish')),
 progress integer not null default 0 check (progress between 0 and 100),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id,source_key)
);
create table if not exists public.mood_checkins (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 mood text not null, created_at timestamptz not null default now()
);
create table if not exists public.posts (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 body text not null check (char_length(body) between 1 and 3000),
 post_type text not null default 'reading-note' check (post_type in ('reading-note','review','quote')),
 visibility text not null default 'public' check (visibility in ('public','followers','private')),
 created_at timestamptz not null default now()
);
create table if not exists public.video_submissions (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 platform text not null check (platform in ('tiktok','instagram','youtube','other')),
 canonical_url text not null, caption text not null default '', rights_confirmed boolean not null default false,
 moderation_status text not null default 'pending' check (moderation_status in ('pending','approved','rejected','removed')),
 created_at timestamptz not null default now(), unique(user_id,canonical_url)
);
create index if not exists shelf_items_user_status_idx on public.shelf_items(user_id,status);
create index if not exists mood_checkins_user_created_idx on public.mood_checkins(user_id,created_at desc);
create index if not exists posts_created_idx on public.posts(created_at desc);
create index if not exists posts_user_id_idx on public.posts(user_id);
create index if not exists video_submissions_status_idx on public.video_submissions(moderation_status,created_at desc);
alter table public.profiles enable row level security;
alter table public.shelf_items enable row level security;
alter table public.mood_checkins enable row level security;
alter table public.posts enable row level security;
alter table public.video_submissions enable row level security;
create policy "profile select own" on public.profiles for select to authenticated using ((select auth.uid())=id);
create policy "profile insert own" on public.profiles for insert to authenticated with check ((select auth.uid())=id);
create policy "profile update own" on public.profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);
create policy "shelf owner access" on public.shelf_items for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "mood owner access" on public.mood_checkins for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "read public posts or own posts" on public.posts for select to authenticated using (visibility='public' or (select auth.uid())=user_id);
create policy "read public posts" on public.posts for select to anon using (visibility='public');
create policy "owner can create posts" on public.posts for insert to authenticated with check ((select auth.uid())=user_id);
create policy "owner can update posts" on public.posts for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "owner can delete posts" on public.posts for delete to authenticated using ((select auth.uid())=user_id);
create policy "read approved videos or own submissions" on public.video_submissions for select to authenticated using (moderation_status='approved' or (select auth.uid())=user_id);
create policy "read approved videos" on public.video_submissions for select to anon using (moderation_status='approved');
create policy "submitter can submit videos" on public.video_submissions for insert to authenticated with check ((select auth.uid())=user_id and rights_confirmed=true and moderation_status='pending');
grant usage on schema public to anon, authenticated;
grant select on public.posts, public.video_submissions to anon, authenticated;
grant select,insert,update,delete on public.shelf_items,public.mood_checkins to authenticated;
grant select,insert,update on public.profiles to authenticated;
grant insert,update,delete on public.posts to authenticated;
grant insert on public.video_submissions to authenticated;
