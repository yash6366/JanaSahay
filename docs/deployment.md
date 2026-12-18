# Install and deploy

## Local prerequisites
Node.js 20+, npm and PostgreSQL 15+. Create an empty database, copy `apps/api/.env.example` to `apps/api/.env`, then set a database URL and random JWT secret of at least 32 characters. Install dependencies with `npm.cmd install`; generate/apply Prisma migrations with `npm.cmd run db:migrate --workspace @janasahay/api`; seed with `npm.cmd run db:seed --workspace @janasahay/api`.

## Run
Start API with `npm.cmd run dev --workspace @janasahay/api`; start web client in a second terminal with `npm.cmd run dev --workspace @janasahay/web`. Set `VITE_API_URL` if API is not at localhost:4000. Build with `npm.cmd run build`.

## Hosting
For a combined Vercel deployment, follow the Vercel instructions below. For separate hosting, deploy `apps/api` to Railway or Render with `DATABASE_URL`, `JWT_SECRET`, `WEB_ORIGIN`, and `PORT`, then deploy `apps/web` to Vercel with `VITE_API_URL` pointed at that API. Require HTTPS and restrict CORS to the deployed origin. Configure backups and log retention.

## Current limitation
Database migrations and category seeding have been verified against Neon. Vercel configuration is included, but no Vercel project or production deployment has been connected.

## Vercel deployment
Import the repository into Vercel with the repository root as the project root. The root `vercel.json` builds the Vite frontend into `apps/web/dist`, generates Prisma Client, and exposes the Express API through Vercel functions that cover API paths one to five segments deep. The frontend calls `/api` on the same deployment in production; leave `VITE_API_URL` unset.

Set these environment variables in Vercel for Production and Preview as appropriate:

- `DATABASE_URL`: Neon pooled PostgreSQL URL (`-pooler`, `sslmode=require`).
- `DIRECT_URL`: direct PostgreSQL URL for schema migrations (`sslmode=require`).
- `JWT_SECRET`: a unique random value with at least 32 characters.
- `WEB_ORIGIN`: the production site's HTTPS origin, including any custom domain.

Vercel deployment hostnames are also allowed automatically for API CORS. Before deploying a schema change, run `npm run db:migrate:deploy --workspace @janasahay/api` with the production `DIRECT_URL` configured. Seed only when you intentionally need the initial catalogue or configured admin accounts; do not run migrations or seeding as part of every build.

Vercel Functions have request-duration and execution limits. Use a managed PostgreSQL provider with pooled connections for the serverless API.
