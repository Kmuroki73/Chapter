# Chapter V4 → V5 delivery roadmap

## Foundation shipped in V4
The static reader experience is committed at repository root. It is intentionally useful without requiring sign-in and clearly labels preview-only functionality.

## Workstream 1 — identity and trust
- Supabase Auth (email/password, magic link and OAuth only after provider configuration).
- Profile onboarding: display name, handle, language, country (optional), reading interests.
- Private-by-default shelf and mood check-ins.
- Account deletion/export, block/mute, report and moderation workflows.
- Rate limits, spam controls, audit trail and admin roles.

## Workstream 2 — catalogue and library
- Cache Open Library records in a normalized books table.
- Deduplicate using source + source key and ISBN where reliable.
- Store user shelf state, progress events, notes, ratings and reviews separately.
- Add search filters: title, author, language, publication year, subject and availability.
- Respect catalogue provider attribution, rate limits and usage terms.

## Workstream 3 — mood-aware recommendation engine
1. Ask for optional session mood, intent, available reading time and preferred intensity.
2. Retrieve candidate books from metadata and curated collections.
3. Rank with explainable weighted signals: session intent, explicit preferences, shelf history, ratings, completion and opt-in feedback.
4. Add diversity/novelty constraints and avoid repeatedly recommending the same authors.
5. Explain every recommendation in human language.
6. Add controls: more like this, not for me, already read, hide mood personalisation and reset profile.
7. Evaluate using saves, starts, completion, satisfaction and diversity—not raw clicks alone.

Do not infer clinical states or sensitive attributes. Mood is contextual, user-selected, transient and private.

## Workstream 4 — social reading
- Posts, reviews, quote cards and book references.
- Reactions, comments, follows and notification preferences.
- Clubs with public/private/invite-only visibility, membership roles and spoiler-aware discussion.
- Challenges with transparent progress and anti-abuse controls.
- Community moderation and clear reporting/appeals.

## Workstream 5 — short video and live discovery
- Creator-submitted canonical TikTok, Instagram and YouTube URLs.
- Platform-approved embeds/oEmbed or authorised APIs only.
- Creator attribution and link-out to the original.
- Moderation, rights confirmation, geographic/age restrictions and takedown process.
- Verified live state from a trusted platform/API signal; never infer or invent live status.
- No downloading/rehosting third-party clips without explicit rights.

## Workstream 6 — quality and scale
- Unit tests for ranking, status transitions and permissions.
- Browser tests for onboarding, search, shelf, mobile nav and accessibility.
- WCAG 2.2 AA review, keyboard focus, reduced motion and screen reader labels.
- Performance budgets, image optimisation, lazy loading, caching and observability.
- Backups, migration rollback plan, secrets rotation and incident response.

## Release gates
- RLS verified with owner, non-owner, anonymous and admin test identities.
- No service-role secret in client bundles.
- No fake activity or fabricated ratings/live status.
- Third-party embeds tested against platform terms and browser restrictions.
- Production build and end-to-end tests pass before public launch.
