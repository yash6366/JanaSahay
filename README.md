# JanaSahay

Government scheme awareness and informational eligibility recommendations for Central Government and Karnataka schemes.

## Status
Initial monorepo foundation. A PostgreSQL server and `DATABASE_URL` are required for database features. Eligibility output is informational and never represents official approval.

## Development
1. Install Node.js 20+ and PostgreSQL 15+.
2. Run `npm.cmd install`.
3. Copy `apps/api/.env.example` to `apps/api/.env` and set `DATABASE_URL` and `JWT_SECRET`.
4. Run `npm.cmd run db:migrate --workspace @janasahay/api` and `npm.cmd run db:seed --workspace @janasahay/api`.
5. Run `npm.cmd run dev`.

The frontend supports English, Kannada and Hindi; the account area uses the API for authentication, profiles,
saved schemes, eligibility history and notices. Public API outages are represented in the UI as explicit
temporary-unavailable states rather than fabricated scheme records.

See `docs/` for architecture, data design, API, testing, user, installation and deployment notes. Progress checklist is in `IMPLEMENTATION.md`.
Official-source scheme seed notes and the limits of automated eligibility checks are in `docs/scheme-data.md`.

Neon-specific pooled runtime and direct migration URL setup: see docs/neon.md. Never commit .env credentials.

