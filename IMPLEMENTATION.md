# JanaSahay implementation status

## Portals
- Public discovery: searchable, filtered official-source scheme catalogue and project notice feed.
- Citizen: registration/login, expanded profile, saved schemes, recommendations, eligibility checks and history,
  notifications, reminder preferences and multilingual account pages.
- Officer: scheme submission, review workflow and sourced catalogue view.
- Admin: verification queue, publish/archive, scheme rules/documents, categories, users/roles, analytics,
  announcements and audit log.
- Interface supports English, Kannada and Hindi across desktop and mobile layouts.

## Source catalogue
- Seeded 12 categories and four official-source records: PM-KISAN, AB PM-JAY, PMAY-U 2.0 and Gruha Jyothi.
- Three records are published with official sources linked; Gruha Jyothi is waiting in the admin verification queue.
- One JanaSahay project notice identifies the catalogue sources; it is not represented as a government notice.
- Automated eligibility rules are intentionally absent for these records until scheme-specific conditions are
  reviewed. The recommendations return “needs more information” rather than guessing.
- See [scheme-data.md](./docs/scheme-data.md) for source links and included facts.

## Database
- Four Prisma migrations are applied to Neon and the category/scheme seed is idempotent.
- Seeded catalog entries have no citizen-created owner; the officer catalog view includes these sourced records.
- No synthetic user identities, profiles, bookmarks, eligibility history or notifications are inserted.

## Verification
- `npm.cmd run check` passes.
- `npm.cmd run build` passes for web and API.
- `npm.cmd run test --workspace @janasahay/api` passes (10 tests).
- `npm.cmd run test:e2e` passes (4 desktop/mobile browser tests).
- API health, categories, published schemes and project notices return data from Neon.

## Remaining operational work
- Continue periodically verifying government scheme details and sources.
- Production deployment, accessibility/performance audit and production smoke tests remain environment-dependent.
