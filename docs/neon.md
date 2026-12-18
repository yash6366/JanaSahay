# Neon setup notes

`DATABASE_URL` must be Neon pooled hostname (`-pooler`) for the long-running/API runtime. `DIRECT_URL` must use the direct hostname and is used by Prisma only for schema migrations. Both require `sslmode=require`; do not commit real credentials. Copy `.env.example` to `.env` and replace placeholders locally.

Prisma schema declares both URLs. Once credentials are installed, run `npm.cmd run db:generate --workspace @janasahay/api`, then `npm.cmd run db:migrate --workspace @janasahay/api` (migration uses DIRECT_URL). Run seed only after migration. No Neon project or branch was modified by this session.
