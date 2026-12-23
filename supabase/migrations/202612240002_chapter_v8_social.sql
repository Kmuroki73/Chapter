-- Chapter V8 social reading schema. Safe to apply after the existing V4/V5 migrations.
create extension if not exists pgcrypto;

-- Extend the existing book shelf without replacing readers' saved items.
alter table public.shelf_items
  add column if not exists work_key text,
  add column if not exists isbn text,
  add column if not exists publisher text,
  add column if not exists publication_year integer,
  add column if not exists format text,
  add column if not exists pages integer,
  add column if not exists notes text not null default '',
  add column if not exists personal_rating numeric(2,1),
  add column if not exists started_at date,
  add column if not exists finished_at date,
  add column if not exists custom_shelf text;

create unique index if not exists shelf_items_user_source_unique on public.shelf_items(user_id,source_key);
create index if not exists shelf_items_work_key_idx on public.shelf_items(user_id,work_key);
create index if not exists shelf_items_updated_idx on public.shelf_items(user_id,updated_at desc);

-- The original public reading-note table becomes the main Chapter post stream.
alter table public.posts alter column user_id drop not null;
alter table public.posts drop constraint if exists posts_post_type_check;
alter table public.posts add constraint posts_post_type_check
  check (post_type in ('reading-note','review','quote','text','photo','video','carousel','recommendation'));
alter table public.posts
  add column if not exists status text not null default 'published' check (status in ('draft','published','hidden','removed')),
  add column if not exists source_kind text not null default 'reader' check (source_kind in ('reader','curated','club')),
  add column if not exists creator_label text,
  add column if not exists creator_handle text,
  add column if not exists title text not null default '',
  add column if not exists category text not null default 'Reading life',
  add column if not exists book_title text,
  add column if not exists book_author text,
  add column if not exists hot_take text,
  add column if not exists media_items jsonb not null default '[]'::jsonb,
  add column if not exists adult_only boolean not null default false,
  add column if not exists mood_tags text[] not null default '{}',
  add column if not exists season_tags text[] not null default '{}',
  add column if not exists weather_tags text[] not null default '{}',
  add column if not exists music_tags text[] not null default '{}',
  add column if not exists tags text[] not null default '{}';

create index if not exists posts_public_feed_idx on public.posts(status,visibility,created_at desc);
create index if not exists posts_category_idx on public.posts(category,created_at desc);
create index if not exists posts_user_created_idx on public.posts(user_id,created_at desc);

drop policy if exists "read public posts" on public.posts;
drop policy if exists "read public posts or own posts" on public.posts;
drop policy if exists "owner can create posts" on public.posts;
drop policy if exists "owner can update posts" on public.posts;
drop policy if exists "owner can delete posts" on public.posts;
create policy "chapter public feed read" on public.posts
  for select to anon using (visibility='public' and status='published');
create policy "chapter member read posts" on public.posts
  for select to authenticated using (
    (visibility='public' and status='published') or (select auth.uid())=user_id
  );
create policy "chapter member create post" on public.posts
  for insert to authenticated with check ((select auth.uid())=user_id and source_kind='reader' and status='published');
create policy "chapter owner update post" on public.posts
  for update to authenticated using ((select auth.uid())=user_id)
  with check ((select auth.uid())=user_id);
create policy "chapter owner delete post" on public.posts
  for delete to authenticated using ((select auth.uid())=user_id);
grant select on public.posts to anon,authenticated;
grant insert,update,delete on public.posts to authenticated;


-- The adult-content policy depends on reader preference state, so create its table first.
create table if not exists public.user_preferences(
  user_id uuid primary key references auth.users(id) on delete cascade,
  mood text,
  weather text,
  season text,
  music text,
  adult_content_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Mature posts are never exposed to visitors and require the reader's own explicit opt-in.
alter table public.posts drop constraint if exists posts_adult_category_check;
alter table public.posts add constraint posts_adult_category_check
  check (adult_only=false or category='Erotica (18+)');
drop policy if exists "chapter public feed read" on public.posts;
drop policy if exists "chapter member read posts" on public.posts;
create policy "chapter public feed read" on public.posts
  for select to anon using (visibility='public' and status='published' and adult_only=false);
create policy "chapter member read posts" on public.posts
  for select to authenticated using (
    (select auth.uid())=user_id or
    (visibility='public' and status='published' and (
      adult_only=false or exists(
        select 1 from public.user_preferences pref
        where pref.user_id=(select auth.uid()) and pref.adult_content_enabled=true
      )
    ))
  );

-- Public reader profile cards expose only the profile fields already present in this table.
drop policy if exists "profile select own" on public.profiles;
create policy "chapter public reader profiles" on public.profiles
  for select to anon,authenticated using (true);
create policy "chapter profile insert own" on public.profiles
  for insert to authenticated with check ((select auth.uid())=id);
create policy "chapter profile update own" on public.profiles
  for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);
grant select on public.profiles to anon,authenticated;
grant insert,update on public.profiles to authenticated;

create table if not exists public.post_likes(
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(post_id,user_id)
);
create index if not exists post_likes_post_idx on public.post_likes(post_id,created_at desc);
alter table public.post_likes enable row level security;
drop policy if exists "chapter likes are public" on public.post_likes;
drop policy if exists "chapter member likes own" on public.post_likes;
create policy "chapter likes are public" on public.post_likes for select to anon,authenticated using(exists(select 1 from public.posts p where p.id=post_id and p.visibility='public' and p.status='published' and (p.adult_only=false or exists(select 1 from public.user_preferences pref where pref.user_id=(select auth.uid()) and pref.adult_content_enabled=true))));
create policy "chapter member likes own" on public.post_likes for insert to authenticated with check((select auth.uid())=user_id and exists(select 1 from public.posts p where p.id=post_id and p.visibility='public' and p.status='published' and (p.adult_only=false or exists(select 1 from public.user_preferences pref where pref.user_id=(select auth.uid()) and pref.adult_content_enabled=true))));
create policy "chapter member removes own like" on public.post_likes for delete to authenticated using((select auth.uid())=user_id);
grant select on public.post_likes to anon,authenticated;
grant insert,delete on public.post_likes to authenticated;

create table if not exists public.post_comments(
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'Reader',
  body text not null check(char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists post_comments_post_idx on public.post_comments(post_id,created_at asc);
alter table public.post_comments enable row level security;
drop policy if exists "chapter comments are public" on public.post_comments;
drop policy if exists "chapter member comments own" on public.post_comments;
drop policy if exists "chapter member deletes own comment" on public.post_comments;
create policy "chapter comments are public" on public.post_comments for select to anon,authenticated using(exists(select 1 from public.posts p where p.id=post_id and p.visibility='public' and p.status='published' and (p.adult_only=false or exists(select 1 from public.user_preferences pref where pref.user_id=(select auth.uid()) and pref.adult_content_enabled=true))));
create policy "chapter member comments own" on public.post_comments for insert to authenticated with check((select auth.uid())=user_id and exists(select 1 from public.posts p where p.id=post_id and p.visibility='public' and p.status='published' and (p.adult_only=false or exists(select 1 from public.user_preferences pref where pref.user_id=(select auth.uid()) and pref.adult_content_enabled=true))));
create policy "chapter member deletes own comment" on public.post_comments for delete to authenticated using((select auth.uid())=user_id);
grant select on public.post_comments to anon,authenticated;
grant insert,delete on public.post_comments to authenticated;

create table if not exists public.post_bookmarks(
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(post_id,user_id)
);
alter table public.post_bookmarks enable row level security;
drop policy if exists "chapter bookmarks are private" on public.post_bookmarks;
create policy "chapter bookmarks select own" on public.post_bookmarks for select to authenticated using((select auth.uid())=user_id);
create policy "chapter bookmarks insert own visible post" on public.post_bookmarks for insert to authenticated
  with check((select auth.uid())=user_id and exists(select 1 from public.posts p where p.id=post_id and p.visibility='public' and p.status='published' and (p.adult_only=false or exists(select 1 from public.user_preferences pref where pref.user_id=(select auth.uid()) and pref.adult_content_enabled=true))));
create policy "chapter bookmarks delete own" on public.post_bookmarks for delete to authenticated using((select auth.uid())=user_id);
grant select,insert,delete on public.post_bookmarks to authenticated;

create table if not exists public.follows(
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  check(follower_id<>following_id),
  unique(follower_id,following_id)
);
create index if not exists follows_target_idx on public.follows(following_id);
alter table public.follows enable row level security;
drop policy if exists "chapter follows are visible" on public.follows;
drop policy if exists "chapter follow owner manages" on public.follows;
create policy "chapter follows are visible" on public.follows for select to anon,authenticated using(true);
create policy "chapter follow owner manages" on public.follows for all to authenticated
  using((select auth.uid())=follower_id) with check((select auth.uid())=follower_id);
grant select on public.follows to anon,authenticated;
grant insert,delete on public.follows to authenticated;

create table if not exists public.user_preferences(
  user_id uuid primary key references auth.users(id) on delete cascade,
  mood text,
  weather text,
  season text,
  music text,
  adult_content_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.user_preferences enable row level security;
drop policy if exists "chapter preferences own" on public.user_preferences;
create policy "chapter preferences own" on public.user_preferences for all to authenticated
  using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
grant select,insert,update,delete on public.user_preferences to authenticated;

-- Ephemeral reader stories: one story can hold several slides, each with its own media.
create table if not exists public.reader_stories(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'Reader',
  caption text not null default '',
  visibility text not null default 'public' check(visibility in ('public','followers','private')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now()+interval '24 hours')
);
create index if not exists reader_stories_expiry_idx on public.reader_stories(expires_at desc);
alter table public.reader_stories enable row level security;
drop policy if exists "chapter reader stories public" on public.reader_stories;
drop policy if exists "chapter reader stories own" on public.reader_stories;
create policy "chapter reader stories public" on public.reader_stories for select to anon using(visibility='public' and expires_at>now());
create policy "chapter reader stories member" on public.reader_stories for select to authenticated using((visibility='public' and expires_at>now()) or (select auth.uid())=user_id);
create policy "chapter reader stories insert own" on public.reader_stories for insert to authenticated with check((select auth.uid())=user_id);
create policy "chapter reader stories update own" on public.reader_stories for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy "chapter reader stories delete own" on public.reader_stories for delete to authenticated using((select auth.uid())=user_id);
grant select on public.reader_stories to anon,authenticated;
grant insert,update,delete on public.reader_stories to authenticated;

create table if not exists public.reader_story_slides(
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.reader_stories(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  media_url text not null,
  media_type text not null check(media_type in ('image','video')),
  caption text not null default '',
  slide_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.reader_story_slides enable row level security;
drop policy if exists "chapter slides public read" on public.reader_story_slides;
drop policy if exists "chapter slides owner manage" on public.reader_story_slides;
create policy "chapter slides public read" on public.reader_story_slides for select to anon,authenticated
  using(exists(select 1 from public.reader_stories s where s.id=story_id and ((s.visibility='public' and s.expires_at>now()) or s.user_id=(select auth.uid()))));
create policy "chapter slides owner manage" on public.reader_story_slides for all to authenticated
  using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
grant select on public.reader_story_slides to anon,authenticated;
grant insert,update,delete on public.reader_story_slides to authenticated;

create table if not exists public.reading_clubs(
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check(char_length(name) between 2 and 80),
  description text not null default '',
  category text not null default 'Fiction',
  visibility text not null default 'public' check(visibility in ('public','private')),
  created_at timestamptz not null default now()
);
alter table public.reading_clubs enable row level security;
drop policy if exists "chapter public clubs" on public.reading_clubs;
drop policy if exists "chapter owner club manage" on public.reading_clubs;
create policy "chapter public clubs" on public.reading_clubs for select to anon,authenticated using(visibility='public' or owner_id=(select auth.uid()));
create policy "chapter owner club manage" on public.reading_clubs for all to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
grant select on public.reading_clubs to anon,authenticated;
grant insert,update,delete on public.reading_clubs to authenticated;

create table if not exists public.club_members(
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.reading_clubs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check(role in ('owner','moderator','member')),
  joined_at timestamptz not null default now(),
  unique(club_id,user_id)
);
alter table public.club_members enable row level security;
drop policy if exists "chapter club membership visible" on public.club_members;
drop policy if exists "chapter member joins club" on public.club_members;
drop policy if exists "chapter member leaves club" on public.club_members;
create policy "chapter club membership visible" on public.club_members for select to anon,authenticated using(exists(select 1 from public.reading_clubs c where c.id=club_id and c.visibility='public') or user_id=(select auth.uid()));
create policy "chapter member joins club" on public.club_members for insert to authenticated with check((select auth.uid())=user_id and ((role='member' and exists(select 1 from public.reading_clubs c where c.id=club_id and c.visibility='public')) or (role='owner' and exists(select 1 from public.reading_clubs c where c.id=club_id and c.owner_id=(select auth.uid())))));
create policy "chapter member leaves club" on public.club_members for delete to authenticated using((select auth.uid())=user_id);
grant select on public.club_members to anon,authenticated;
grant insert,delete on public.club_members to authenticated;

create table if not exists public.reading_challenges(
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete cascade,
  title text not null check(char_length(title) between 2 and 100),
  description text not null default '',
  target_type text not null default 'pages' check(target_type in ('pages','books','minutes')),
  target_value integer not null default 10 check(target_value>0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null default (now()+interval '30 days'),
  status text not null default 'open' check(status in ('open','completed','cancelled')),
  created_at timestamptz not null default now()
);
alter table public.reading_challenges enable row level security;
drop policy if exists "chapter open challenges" on public.reading_challenges;
drop policy if exists "chapter challenge owner manage" on public.reading_challenges;
create policy "chapter open challenges" on public.reading_challenges for select to anon,authenticated using(status='open' or creator_id=(select auth.uid()));
create policy "chapter challenge owner manage" on public.reading_challenges for all to authenticated using(creator_id=(select auth.uid())) with check(creator_id=(select auth.uid()));
grant select on public.reading_challenges to anon,authenticated;
grant insert,update,delete on public.reading_challenges to authenticated;

create table if not exists public.challenge_members(
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.reading_challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  progress integer not null default 0 check(progress>=0),
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(challenge_id,user_id)
);
alter table public.challenge_members enable row level security;
drop policy if exists "chapter challenge progress visible" on public.challenge_members;
drop policy if exists "chapter member progress manage" on public.challenge_members;
create policy "chapter challenge progress visible" on public.challenge_members for select to anon,authenticated using(exists(select 1 from public.reading_challenges c where c.id=challenge_id and c.status='open') or user_id=(select auth.uid()));
create policy "chapter member progress insert open challenge" on public.challenge_members for insert to authenticated with check((select auth.uid())=user_id and exists(select 1 from public.reading_challenges c where c.id=challenge_id and c.status='open'));
create policy "chapter member progress update own" on public.challenge_members for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy "chapter member progress delete own" on public.challenge_members for delete to authenticated using((select auth.uid())=user_id);
grant select on public.challenge_members to anon,authenticated;
grant insert,update,delete on public.challenge_members to authenticated;

create table if not exists public.custom_shelves(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check(char_length(name) between 1 and 60),
  description text not null default '',
  created_at timestamptz not null default now(),
  unique(user_id,name)
);
alter table public.custom_shelves enable row level security;
drop policy if exists "chapter custom shelves own" on public.custom_shelves;
create policy "chapter custom shelves own" on public.custom_shelves for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
grant select,insert,update,delete on public.custom_shelves to authenticated;

create table if not exists public.content_reports(
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  reason text not null check(char_length(reason) between 3 and 1000),
  status text not null default 'pending' check(status in ('pending','reviewed','actioned','dismissed')),
  created_at timestamptz not null default now()
);
alter table public.content_reports enable row level security;
drop policy if exists "chapter reports private" on public.content_reports;
create policy "chapter reports private" on public.content_reports for all to authenticated using((select auth.uid())=reporter_id) with check((select auth.uid())=reporter_id);
grant insert,select on public.content_reports to authenticated;

-- Media is public to view, but each signed-in reader may upload only into their own folder.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('chapter-media','chapter-media',true,104857600,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime'])
on conflict(id) do update set public=true,file_size_limit=104857600,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "chapter media public read" on storage.objects;
drop policy if exists "chapter media owner upload" on storage.objects;
drop policy if exists "chapter media owner update" on storage.objects;
drop policy if exists "chapter media owner delete" on storage.objects;
create policy "chapter media public read" on storage.objects for select to anon,authenticated using(bucket_id='chapter-media');
create policy "chapter media owner upload" on storage.objects for insert to authenticated with check(bucket_id='chapter-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "chapter media owner update" on storage.objects for update to authenticated using(bucket_id='chapter-media' and (storage.foldername(name))[1]=(select auth.uid())::text) with check(bucket_id='chapter-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "chapter media owner delete" on storage.objects for delete to authenticated using(bucket_id='chapter-media' and (storage.foldername(name))[1]=(select auth.uid())::text);

-- Curated launch material, preserving creator attribution and the original grouping of the anthology carousel.
insert into public.posts
  (id,user_id,body,post_type,visibility,status,source_kind,creator_label,creator_handle,title,category,book_title,book_author,hot_take,media_items,mood_tags,season_tags,weather_tags,music_tags,adult_only)
values
('80000000-0000-4000-8000-000000000001',null,'A collection of passages about love, time, choices and the weight of the words we build our lives around.','carousel','public','published','curated','The Book Tribe','@thebooktribe_','This Too Shall Pass','Poetry','This Too Shall Pass: A Stream of Consciousness Anthology','Compiled by Momentary Existentialism','The thread running through these pages is simple: words can build a city of hope, but only actions decide whether anyone gets to live in it.','[{"type":"image","url":"/85c83d19576e415fe825518b3f10c78b.webp","alt":"This Too Shall Pass anthology cover"},{"type":"image","url":"/4d9a78f253b4775f6926d0e047748ff3.webp","alt":"Khush Bakht passage about a city of hope"},{"type":"image","url":"/d3cd87eb22ae6894515147992b2b4e34.webp","alt":"Passage about love and replaceability"},{"type":"image","url":"/76a3a6c97b5575c2550472e80853348c.webp","alt":"Passage about peace of mind"},{"type":"image","url":"/f1f402635e7179b1d6dddd394c07d288.webp","alt":"Passage about relationships becoming performances"},{"type":"image","url":"/3a5c77666d93aabc87f6e22681c9977a.webp","alt":"Janine Hemmer passage about paths crossing"},{"type":"image","url":"/c13a723cea93500dc6218bb2d7f73dbd.webp","alt":"Passage about being loved as you are"}]'::jsonb,ARRAY['Reflective','Romantic','Challenged'],ARRAY['Autumn','Winter'],ARRAY['Rainy','Cloudy','Cool'],ARRAY['Silence','Ambient','Instrumentals'],false),
('80000000-0000-4000-8000-000000000002',null,'A reminder to stop postponing the small, meaningful things that make a life feel like your own.','photo','public','published','curated','Books for Life GH','@booksforlifegh','Don''t Leave Anything for Later','Personal growth','Don''t Leave Anything for Later: Stop Waiting, Start Living','Library Mindset','The real cost of waiting is that the calendar keeps moving even when we decide we are not ready.','[{"type":"image","url":"/099982c71569325f9c60991cb3f85dcc.webp","alt":"Don''t Leave Anything for Later book cover"}]'::jsonb,ARRAY['Inspired','Challenged','Hopeful'],ARRAY['Spring','Summer'],ARRAY['Sunny','Warm'],ARRAY['Instrumentals','Soundtracks','With lyrics'],false),
('80000000-0000-4000-8000-000000000003',null,'The magic you are looking for is in the work you are avoiding.','quote','public','published','curated','Books for Life GH','@booksforlifegh','The work you keep avoiding','Personal growth','Book notes and highlighted passages','Passage credited to Dipen Parmar','Sometimes the next door is not hidden. It is the task we keep negotiating with ourselves to avoid.','[{"type":"image","url":"/2925ecbd135f6e73a4852d425898047a.webp","alt":"Highlighted passage about the work you are avoiding"}]'::jsonb,ARRAY['Challenged','Inspired'],ARRAY['Spring','Summer'],ARRAY['Sunny','Warm','Cloudy'],ARRAY['Instrumentals','Ambient'],false),
('80000000-0000-4000-8000-000000000004',null,'A passage about waiting for something extraordinary and the years passing while we wait.','quote','public','published','curated','Books for Life GH','@booksforlifegh','The danger of waiting','Philosophy','Book notes and highlighted passages','Passage attributed to Charles Bukowski','Waiting can look like patience from the outside. From the inside, it can become a way of handing our choices to time.','[{"type":"image","url":"/2e2c7b24200a78896c5635f5f499cf4e.webp","alt":"Highlighted passage attributed to Charles Bukowski"}]'::jsonb,ARRAY['Reflective','Challenged'],ARRAY['Autumn','Winter'],ARRAY['Rainy','Cool'],ARRAY['Silence','Ambient'],false),
('80000000-0000-4000-8000-000000000005',null,'A page about delayed gratification, decisions and the difficult choice that asks more of us.','photo','public','published','curated','Books for Life GH','@booksforlifegh','The choice in front of you','Psychology','Book notes and highlighted passages','Reading note','Discipline is often a decision we practise while nobody is watching.','[{"type":"image","url":"/33175d1f6892c1cf6b846d51ed1fc2c2.webp","alt":"Page about delayed gratification and the do it or do not do it choice"}]'::jsonb,ARRAY['Challenged','Curious'],ARRAY['Spring','Autumn'],ARRAY['Cloudy','Cool'],ARRAY['Instrumentals','Silence'],false),
('80000000-0000-4000-8000-000000000006',null,'A physical win. A mental win. A spiritual win. A small daily practice can make a day feel complete.','quote','public','published','curated','Books for Life GH','@booksforlifegh','Three small wins','Personal growth','Book notes and highlighted passages','Passage credited as Unknown','A reading habit is one of those quiet mental wins: small enough to repeat, meaningful enough to change how a day feels.','[{"type":"image","url":"/4c66e5b5e801964af44ab89be46db6b5.webp","alt":"Three daily wins passage"}]'::jsonb,ARRAY['Hopeful','Inspired'],ARRAY['Spring','Summer'],ARRAY['Sunny','Warm'],ARRAY['Instrumentals'],false),
('80000000-0000-4000-8000-000000000007',null,'A highlighted passage about taking thoughtful risks, exploring and learning something new.','photo','public','published','curated','Books for Life GH','@booksforlifegh','Leave the safe harbour','Personal growth','Book notes and highlighted passages','Reading note','Growth does not require reckless leaps. It can start with one deliberate step outside a routine that has become too small.','[{"type":"image","url":"/54bdb8b0b2d4b5d55816da0832e79ce9.webp","alt":"Passage about taking risks and exploring"}]'::jsonb,ARRAY['Adventurous','Hopeful','Inspired'],ARRAY['Spring','Summer'],ARRAY['Sunny','Windy','Warm'],ARRAY['Soundtracks','With lyrics'],false),
('80000000-0000-4000-8000-000000000008',null,'A passage about time, responsibility and choosing what helps you grow.','quote','public','published','curated','Books for Life GH','@booksforlifegh','Stop standing in your own way','Psychology','Book notes and highlighted passages','Reading note','Self-improvement becomes more useful when it stops being a performance and becomes a series of honest, ordinary choices.','[{"type":"image","url":"/c5c62ea0aa2ca078389ad97ca2d17357.webp","alt":"Passage about stopping wasted time"}]'::jsonb,ARRAY['Challenged','Reflective'],ARRAY['Autumn','Winter'],ARRAY['Cloudy','Rainy'],ARRAY['Silence','Ambient'],false),
('80000000-0000-4000-8000-000000000009',null,'One short sentence that makes a long look at the year ahead.','quote','public','published','curated','Books for Life GH','@booksforlifegh','Don''t spend another year the same way','Personal growth','Book notes and highlighted passages','Reading note','A fresh page is useful only when we write a different next line.','[{"type":"image","url":"/b73add0de093f13b36d32169ed8b793e.webp","alt":"Passage about not repeating the same year"}]'::jsonb,ARRAY['Challenged','Hopeful'],ARRAY['Winter','Spring'],ARRAY['Cool','Sunny'],ARRAY['Instrumentals','Soundtracks'],false),
('80000000-0000-4000-8000-000000000010',null,'A short introduction to acceptance and commitment therapy, and the difference between chasing happiness and making room for a meaningful life.','video','public','published','curated','Reader video','Community clip','The Happiness Trap','Psychology','The Happiness Trap','Russ Harris','The goal is not to feel good every minute. It is to build a life that still matters when feelings change.','[{"type":"video","url":"/db6b5276c37bf32ec6a610b77a2a14d4.mp4","alt":"The Happiness Trap video"}]'::jsonb,ARRAY['Reflective','Challenged'],ARRAY['Autumn','Winter'],ARRAY['Rainy','Cloudy','Cool'],ARRAY['Silence','Ambient'],false),
('80000000-0000-4000-8000-000000000011',null,'A fast list of books about love, intimacy, discipline and the way attention shapes our choices.','video','public','published','curated','Shredded Shelf','@shredded_shelf','Four books to rethink desire and attention','Relationships','Essays in Love · The Way of the Superior Man · Dopamine Detox','Alain de Botton · David Deida · Thibaut Meurisse','The interesting question is not whether a book can change your relationships. It is which belief you are willing to question after reading it.','[{"type":"video","url":"/fb99ed1e8d13a0195cf71774d30e2ddd.mp4","alt":"Four books to rethink desire and attention"}]'::jsonb,ARRAY['Curious','Reflective','Challenged'],ARRAY['Autumn'],ARRAY['Cloudy'],ARRAY['Instrumentals'],false),
('80000000-0000-4000-8000-000000000012',null,'A highlighted passage that turns the reader''s attention inward.','video','public','published','curated','Reader video','Community clip','A passage about the world within you','Philosophy','The World Is in You All','Title shown in the uploaded clip','The best passages sometimes work like a mirror: they make you notice a thought you had not quite put into words.','[{"type":"video","url":"/d8ad03c6b4f94076fcac6210e59644d7.mp4","alt":"A passage about the world within you"}]'::jsonb,ARRAY['Reflective','Curious'],ARRAY['Autumn','Winter'],ARRAY['Cloudy','Rainy'],ARRAY['Ambient','Silence'],false),
('80000000-0000-4000-8000-000000000013',null,'A short reading moment from Brianna Wiest''s collection of reflections on healing and self-understanding.','video','public','published','curated','Reader video','Community clip','When you''re ready, this is how you heal','Personal growth','When You''re Ready, This Is How You Heal','Brianna Wiest','Healing is not a switch that flips. It is often a quiet return to yourself, made one decision at a time.','[{"type":"video","url":"/2d19c850bdc01589394d898bec223caa.mp4","alt":"When You''re Ready, This Is How You Heal"}]'::jsonb,ARRAY['Hopeful','Reflective','Low energy'],ARRAY['Winter','Spring'],ARRAY['Rainy','Cool','Cloudy'],ARRAY['Ambient','Instrumentals'],false),
('80000000-0000-4000-8000-000000000014',null,'A quiet reading routine, captured in a few seconds.','video','public','published','curated','Reader video','Community clip','One hour. Two months. A random night.','Reading life','A reading routine','Reader-submitted clip','A reading life is usually built in small private moments, not in perfect-looking routines.','[{"type":"video","url":"/3d682a0ea92b2f569e7dcaa7c02743ea.mp4","alt":"A quiet reading routine"}]'::jsonb,ARRAY['Hopeful','Low energy'],ARRAY['Any'],ARRAY['Any'],ARRAY['Silence','Ambient'],false)
on conflict(id) do nothing;

-- Keep seed posts visible to visitors. User-created posts still require a signed-in owner.
update public.posts set source_kind='curated' where id::text like '80000000-%';
