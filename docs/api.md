# API reference (v1)

All endpoints are rooted at `/api`. Private endpoints require `Authorization: Bearer <token>`.

- `GET /health` health status
- `POST /auth/register` citizen registration with consent; password min 10 chars
- `POST /auth/login` login
- `GET /me`, `PATCH /me/profile` citizen account/profile
- `POST /me/recommendations` informational scheme overview for the signed-in citizen; does not write eligibility history
- `GET /schemes?search=&level=&categoryId=&page=` published verified catalog
- `POST /schemes/:id/eligibility` citizen eligibility evaluation and saved history
- `GET /me/eligibility-history` recent checks
- `GET /me/bookmarks`, `PUT|DELETE /me/bookmarks/:schemeId`
- `GET /me/notifications`, `PATCH /me/notifications/:id/read`
- `GET|PUT /me/notification-preferences`
- `GET /categories`, `GET /announcements`
- `POST /admin/schemes` administrator/officer submission (pending verification)
- `POST /admin/schemes/:id/rules`, `POST /admin/schemes/:id/publish` administrator rule/publish actions
- `GET /admin/summary`, `GET /admin/audit-logs`, `POST /admin/announcements` administrator functions
- `GET /admin/verification-queue`, `GET|POST /admin/departments`, scheme assignment, translations, and catalog maintenance routes
- `POST /admin/deadline-reminders` creates deduplicated in-app deadline notices for bookmarked published schemes

Validation failures return 400 with field issue details. Unauthenticated requests return 401; forbidden roles return 403. Eligibility responses are informational.
