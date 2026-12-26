# 0003: A launch for a few masters without everything the standards ask for

Date: 2026-12-26

## Decision

The app runs on free Vercel and Neon. It deviates from the standards' production requirements as follows:

- Changes are pushed straight to `main`, without a Pull Request.
- There is no staging: Vercel builds only `main`.
- There is no Renovate, error monitoring or uptime monitoring.
- There is no command that exports a master's data.
- There are no database backups of our own and no quarterly restore check.

## Why

One person uses it, later possibly 2–3. The owner wants the simplest, free launch and declined database backups, emails about failures and a test copy.

## Consequences

- The checks on GitHub protect against a bad version: without them Vercel doesn't release it to the site. Migrations are applied before the checks finish, so each has to be compatible with the previous code.
- We learn about a failure from the master. Vercel keeps its logs for only an hour.
- The database can be restored in Neon at most 6 hours back.
- Dependencies are updated by hand. `pnpm audit` in CI warns about known vulnerabilities, but only when something is pushed.
- If the app becomes paid or gets more users, this decision is reviewed.
