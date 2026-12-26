# Особлива

A diary for beauty masters: the whole week on one screen, a client written down in a few taps.

## Setup

1. Install the packages with `pnpm install` and start Docker.
2. Copy `.env.example` to `.env` and fill in `BETTER_AUTH_SECRET`.
3. Start the database with `pnpm db:up` and create its tables with `pnpm db:migrate`.

## Commands

- `pnpm dev`: the dev server
- `pnpm db:generate`: a migration for a changed schema, applied by `pnpm db:migrate`
- `pnpm test`: unit, database and component tests; Docker has to be running
- `pnpm build`, then `pnpm start`: the production build
- `pnpm e2e`: browser tests with accessibility and JS size checks, on the production build. First run `pnpm build`, stop `pnpm dev` (it holds the same port) and, once per machine, run `pnpm exec playwright install chromium`
