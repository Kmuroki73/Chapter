# Chapter V9 — the living reading room

Chapter keeps the original promise of the reading club: a practical personal library, real reading progress and a record of the books that shape a reader. V8 builds a social discovery layer around that foundation.

## Product centre

**Read more. Discover more. Share more. Connect through books.**

Readers can browse without an account. An account is required to like, comment, follow, bookmark, save books to a synced shelf, join clubs or publish posts and stories.

## V8 experience

- Reading ritual for mood, weather, season and music preference.
- Discovery across a curated editorial stream and community posts.
- Categories, search and mood-aware ordering.
- Portrait video and photo posts with full-screen viewing and multi-image carousels.
- Title, associated book, creator attribution and a Chapter hot take on each post.
- Reader stories that expire after 24 hours.
- Post composer for text, camera capture, gallery photos and video.
- My Shelf with Want to read, Currently reading, Read, Re-reading, Paused and Did not finish.
- Open Library search by title, author, ISBN or subject, including edition selection.
- Reading clubs and community challenges.
- Light, dark and system theme settings.
- A separate, opt-in 18+ shelf. The launch media in this repository is not classified as erotica.

The visual language follows the supplied Kendihope reference: navy and blue-grey, quiet mint accents, editorial serif titles and a restrained sans-serif interface. Songa V5's engineering approach is used for modular, dependency-light source, deterministic static builds, syntax checks and lazy media playback; Songa's travel code and data are not copied.

## Local development and build

- Node.js 20 or newer
- Run npm run check
- Run npm run build
- Static output: dist/

Cloudflare Pages:
- Build command: npm run build
- Build output directory: dist
- Root directory: /

The build copies the app shell, modules, stylesheet and media already under public/ to the deployable output.

## Supabase

Project: zojyxehbmbtpppukyqqu (eu-west-1)

Browser configuration is in config.js and uses a Supabase publishable key. Never place a service-role key or secret in this repository.

V8 schema: supabase/migrations/202612240002_chapter_v8_social.sql

The migration extends the existing V4/V5 profiles, shelf, posts and stories. It adds media metadata, reactions, comments, bookmarks, follows, ephemeral reader stories, clubs, challenges, custom shelves, public media storage and report workflows. Public reading is allowed; member actions require authenticated Supabase sessions and Row Level Security.

Phone OTP and Google OAuth require those providers to be enabled in Supabase Auth settings. SMS delivery depends on the configured SMS provider. Email/password is also supported.

## Media and rights

The existing uploaded media is retained in public/. Each curated post preserves the creator watermark/handle visible in its source. The seven photographs belonging to This Too Shall Pass appear together in one horizontally scrollable gallery. The post about four books to rethink desire and attention is filed under Relationships, not Erotica.

Readers should upload only media and text they own or have permission to share. Adult content is opt-in, hidden by default and self-attested as 18+ in this release. A robust age-assurance process and moderation operation are still release requirements before enabling unrestricted adult publishing.

## What is deliberately not claimed

The app has not been independently security-audited, accessibility-certified or browser-tested on every device. Social counts and community features depend on applying the V8 Supabase migration. Cloudflare deployment must complete before the public domain reflects this commit.


## V9 — The living reading room

- Full-width portrait coffee-and-book opening film, muted autoplay, slow-motion playback, tap-for-sound, and a bundled reading-video fallback.
- Vertical discovery feed with horizontal swipe carousels for multi-image reading stories.
- Trending reader feed ranked by engagement.
- Chapter Sound mood page with Spotify-inspired artwork and links to open music in Spotify. Spotify playback/OAuth is not embedded.
- Personalized Night Owl greeting and a local reading-time estimate.
- Browser notification permission panel, requested only after a reader taps Enable.
- Photo capture, press-and-hold video capture, gallery uploads, and handwriting-photo transcription. OCR text stays editable before publication.
- Reader notification and reading-session schema migration at supabase/migrations/202612240003_chapter_v9_reader_experience.sql.

The V9 opening-film path is /chapter-coffee-book-v9.mp4. The GitHub file connector used for this commit supports text blobs; the uploaded MP4 is not included as a repository binary in this commit. Until it is uploaded to public/, the V9 player falls back to the existing bundled reading clip. Cloudflare Pages still uses npm run build and dist/.
