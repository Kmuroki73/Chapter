# Chapter V4 — a thoughtful home for readers

Chapter is a responsive reading-community experience built around personal discovery, mood-aware recommendations, a reader-owned shelf and creator-first book-video discovery.

## What is included in this V4 commit
- Responsive desktop, tablet and mobile layouts with touch-first bottom navigation.
- Chapter Mood Compass with nine optional moods and transparent reading-path explanations.
- Mood-led Open Library catalogue search.
- Personal shelf with local persistence, status tracking and completion progress.
- African literature collections: African fiction, Kenyan writers, African women writers and translated literature.
- Book video discovery entry points for BookTok and Bookstagram.
- Creator-first video policy: external original links, no scraping or unlicensed rehosting; live status must be verified.
- Reading club, challenge and profile product surfaces.
- Editorial content is explicitly labelled as preview content; no fake member activity.

## Deploy on Cloudflare Pages
This V4 root experience is a static web app. Set:
- Framework preset: None
- Build command: (leave blank)
- Build output directory: /
- Root directory: /

The root `index.html` is the entry point. A custom domain can be attached after the Pages project is created.

## Current limitations — important
This is the first committed V4 product experience, not yet a fully connected multi-user production platform. Shelf and mood preferences currently use browser localStorage. Authentication, synced accounts, real clubs, community publishing, notifications, moderation, media uploads and live creator feeds require the backend/integrations described in `docs/ROADMAP.md`. Open Library search requires an internet connection.

## Recommendation design
The current mood compass is an explainable rule-based prototype, not a trained AI model. The production recommender should combine explicit mood/session intent, chosen genres and languages, shelf activity, catalogue metadata and opt-in feedback. It must provide a reason for each suggestion, allow reset/opt-out and use diversity constraints. Never infer mental-health diagnoses or use private mood notes for advertising.

## Creator and platform integrity
TikTok and Instagram content should be displayed using platform-approved APIs, oEmbed/player embeds, creator-submitted canonical links or licensed feeds. Platform approval, permissions, creator attribution, moderation and takedown handling are prerequisites. Do not scrape private content, download videos without rights or fabricate live badges.

## Next milestones
1. Connect the dedicated Chapter Supabase project and apply reviewed migrations.
2. Implement Auth, onboarding, profiles and account recovery.
3. Replace localStorage with user-scoped database persistence and tested RLS.
4. Implement explainable hybrid recommendations and feedback events.
5. Add community posting, clubs, challenges, follows, notifications and moderation.
6. Add official video embeds, creator submissions and verified live event signals.
7. Add automated tests, accessibility checks, observability and performance budgets.

Dedicated Supabase project ref: `zojyxehbmbtpppukyqqu` (eu-west-1). Never reuse another product's Supabase project or expose service-role credentials in browser code.


## Guest-first access and account actions
Visitors can browse Home, Discover, mood paths, public reading areas, challenges and book-video discovery without an account. Signing in is required before saving a book, changing synced reading progress, publishing a reading note, or submitting a creator video link. These write paths are backed by Supabase Auth and owner-scoped Row Level Security. Video submissions enter moderation and are not automatically published.

Supabase project: `zojyxehbmbtpppukyqqu`. The browser uses only the project's publishable key; never place a service-role key in this repository.
