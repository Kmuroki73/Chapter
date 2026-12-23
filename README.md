# Chapter — a story-first home for readers

Chapter brings the reading moment and the story together. It is designed for readers who want more than a static book catalogue: it asks how the day feels, then helps them find something worth reading.

## Current experience

- **Reading ritual:** choose a mood, describe the weather outside, and choose whether to read in silence, with instrumentals, ambient sound or music with lyrics.
- **Mood-aware story discovery:** the starter collection is ranked against those three choices. Preferences are optional, can be changed at any time and are stored in the browser for this release.
- **Ten original starter stories:** short fiction across literary, city, romance, family, magical-realism, mystery, nature, speculative and coastal genres.
- **Story reader:** a focused long-form reading view with save-to-shelf and mark-as-read actions.
- **Community publishing:** signed-in readers can publish original stories, chapters, poems and scenes to the public story feed.
- **Personal shelf:** save books and stories and track Want to read, Currently reading, Read, Re-reading, Paused and Did not finish.
- **Book editions:** search the Open Library catalogue and inspect the editions and formats it reports before saving an edition.
- **African discovery:** entry points for African fiction, Kenyan writers, African women writers and translated literature.
- Responsive desktop, tablet and mobile layouts with touch-first navigation.

The ten starter stories are bundled into the frontend as a reliable fallback and seeded into Supabase by the V5 migration. New community stories are loaded from Supabase.

## Deploy on Cloudflare Pages

This is a static web app:

- Framework preset: **None**
- Build command: **leave blank**
- Build output directory: **/**
- Root directory: **/**

The root `index.html` is the entry point. Deploy the `main` branch to the Chapter Cloudflare Pages project.

## Supabase setup

Chapter uses its dedicated Supabase project: `zojyxehbmbtpppukyqqu` (eu-west-1). The browser uses only the project's publishable key; never add a service-role or secret key to this repository.

The V4 foundation migrations and V5 migration in `supabase/migrations/202612240001_chapter_stories_and_rereads.sql` are applied to the connected project. The V5 migration created the public story catalogue, seeded the ten original stories and added the Read/Re-reading shelf statuses. The migration explicitly grants only public read access to anonymous visitors and authenticated write access to story authors, with RLS enabled.

Email/password authentication is required for account-owned actions such as saving to a synced shelf and publishing. Visitors can browse the starter collection without signing in.

## Recommendation and privacy design

The current recommendation layer is an explainable tag-ranking prototype. It compares the reader's chosen mood, self-described weather and music preference with story tags. It is not a trained AI model and it does not fetch precise location or weather automatically. The reader can leave weather as "Not sure" and can change or clear their choices at any time.

The production recommender should add diverse catalogue retrieval, explicit feedback controls, reading-time and language preferences, novelty constraints and evaluation based on satisfaction and reading completion—not raw clicks. Mood is a user-selected session preference, never a diagnosis or advertising profile.

## Book catalogue and editions

Open Library provides external book search and available edition metadata. Chapter shows publisher, publication date, physical format, page count and ISBN only where the catalogue provides them. Edition coverage is not complete and availability is not guaranteed.

## Creator and platform integrity

TikTok and Instagram content should be displayed through platform-approved embeds, creator-submitted canonical links or authorised APIs. Do not scrape private content, download videos without rights or fabricate live status.

## Still to build

- Story moderation, reader reporting, abuse/spam controls and author profile controls.
- Editing, drafts, scheduled publishing, series/chapters and richer formatting.
- Bookmarks, notes, highlights, reading-progress history and language/audio availability.
- Reactions, comments, follows, reading clubs, challenges and notifications.
- Verified creator streams, official video embeds and live event integrations.
- Automated browser tests, accessibility review, observability and performance budgets.
