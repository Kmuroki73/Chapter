# Chapter V5 → V6 delivery roadmap

## Shipped in V5 foundation
- Fixed the JavaScript parse failure that prevented the page renderer and homepage hero from running.
- Story-first Home and Stories screens.
- Reading ritual for optional mood, self-described weather and music preference.
- Explainable tag ranking over ten original starter stories.
- Long-form story reader with save and mark-as-read actions.
- Supabase story publishing and public feed schema with Row Level Security.
- Ten starter stories seeded in the Chapter database migration, with bundled frontend fallback.
- Personal shelf labels: Want to read, Currently reading, Read, Re-reading, Paused and Did not finish.
- Open Library book search plus edition/format lookup.
- Responsive navigation for Home, Stories, Discover and My Shelf.

## Workstream 1 — identity and trust
- Profile onboarding: display name, handle, language, country (optional), reading interests.
- Account recovery, export and deletion.
- Reader blocking, muting, reporting and moderation workflows.
- Rate limits, spam controls, audit trail and admin roles.
- Add draft and private-story states, author editing and deletion controls.

## Workstream 2 — catalogue and library
- Cache Open Library records in a normalized books and editions catalogue.
- Deduplicate using source + source key and ISBN where reliable.
- Store user shelf state, progress events, notes, ratings and reviews separately.
- Add filters for language, publication year, subject and availability.
- Show format/availability distinctions only when verified catalogue data exists.

## Workstream 3 — mood-aware recommendation engine
1. Keep the session ritual optional: mood, weather atmosphere, music preference, intent and available reading time.
2. Retrieve candidates from public community stories, curated collections and book metadata.
3. Rank with explainable signals and show why a story was selected.
4. Add diversity constraints and avoid repeatedly recommending the same authors.
5. Controls: more like this, not for me, already read, hide mood personalisation and reset preferences.
6. Evaluate using saves, starts, completion, satisfaction and diversity—not raw clicks alone.

Mood remains contextual, user-selected and private. Do not infer clinical states or use mood notes for advertising. Weather remains user-described unless a reader explicitly opts into location-based weather.

## Workstream 4 — social reading
- Reactions, comments, follows and notification preferences.
- Clubs with public/private/invite-only visibility, membership roles and spoiler-aware discussion.
- Challenges with transparent progress and anti-abuse controls.
- Community moderation, reporting and appeals.

## Workstream 5 — short video and live discovery
- Creator-submitted canonical TikTok, Instagram and YouTube URLs.
- Platform-approved embeds/oEmbed or authorised APIs only.
- Creator attribution and link-out to the original.
- Moderation, rights confirmation, geographic/age restrictions and takedown process.
- Verified live state from a trusted platform/API signal; never infer or invent live status.
- No downloading/rehosting third-party clips without explicit rights.

## Workstream 6 — quality and scale
- Browser tests for rendering, guest browsing, mood ritual, story reader, auth, search, shelf transitions and mobile navigation.
- RLS tests for anonymous readers, story authors and non-owners.
- WCAG 2.2 AA review, keyboard focus, reduced motion, semantic headings and screen-reader labels.
- Performance budgets, image optimisation, caching and observability.
- Backups, migration rollback plan, secrets rotation and incident response.

## Release gates
- RLS verified with owner, non-owner and anonymous identities.
- New public tables have explicit minimum grants and RLS enabled.
- No service-role secret in client bundles.
- Third-party embeds tested against platform terms and browser restrictions.
- Production browser tests and accessibility checks pass before public launch.
