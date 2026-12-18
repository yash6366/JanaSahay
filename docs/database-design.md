# Data model

UUID primary keys connect users, profiles, schemes, categories, departments, requirements, eligibility outcomes, bookmarks, notifications and audit events. Scheme eligibility criteria are stored as typed operator/value rules; citizen profile values are checked server-side. User deletion cascades to the profile; scheme deletion cascades to requirements/documents/bookmarks. Eligibility results and audit entries retain references for history. Indexes cover scheme publication filters, category, citizen history, notifications and audit chronology.

See `apps/api/prisma/schema.prisma` for the authoritative schema. Migrations should be generated with `npm.cmd run db:migrate --workspace @janasahay/api` after configuring PostgreSQL.
