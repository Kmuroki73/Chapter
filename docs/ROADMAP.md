# Chapter V8 — product and release notes

## North star
Make reading easier to organise and sustain, and help readers discover books through people they trust. The personal shelf stays a first-class feature; the social layer exists to make reading more discoverable and more connected.

## V8 release foundations
- Modular static app structure; no dependency-heavy framework required.
- Responsive reading room with accessible light/dark/system themes.
- Mood, weather, season and music filters.
- Curated media posts, full-screen viewing and image carousels.
- Community publishing with text and media.
- Open Library search and edition metadata.
- Synced shelf, status updates and rereading.
- Reader profiles, reactions, comments, follows and bookmarks.
- 24-hour reader stories.
- Public/private reading clubs and challenges.
- Opt-in adult shelf, hidden by default.

## Release gates still required
- Confirm Supabase Auth phone OTP and Google OAuth providers and SMS delivery settings.
- Run anonymous, member, non-owner and owner Row Level Security tests for every new table.
- Configure moderation queues, abuse reporting review and author takedown workflows.
- Implement stronger age assurance before unrestricted 18+ publishing.
- Browser-test keyboard navigation, screen readers, reduced motion, Android camera/gallery pickers and iOS upload behavior.
- Verify Cloudflare Pages build and the live domain after propagation.
- Add observability, backups, rollback drills and retention/deletion workflows.

## Next iterations
- Reader recommendations using shelf history with clear user controls.
- Saved highlights, reading notes, ratings and review editing.
- Chapter/series publishing, drafts and scheduled releases.
- Story reactions and replies, notifications and profile highlights.
- Club discussion threads, moderators, weekly reading plans and challenge progress.
- More metadata providers and multilingual editions.
