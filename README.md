# Osoblyva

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
- `pnpm e2e`: browser tests with accessibility and JS size checks, on the production build and a database of their own (`osoblyva_e2e`). First run `pnpm build` and, once per machine, `pnpm exec playwright install chromium`
- `pnpm user:set-password`: a new password for a master who forgot theirs. The app sends no emails, so there is no other way back in. It asks for the email and the password, and signs the master out everywhere. It works with the local database; with `--production` it asks for the real one's address (Neon: Connect) and for a confirmation

## Production

The app runs on Vercel, at https://osoblyva-app.vercel.app, and its database on Neon, both in Frankfurt. The database belongs to the Vercel account: removing the Neon integration there deletes it with all its data.

- A push to `main` starts the checks on GitHub and a build on Vercel, which first applies the migrations. The new version reaches the site once the checks have passed.
- The migrations don't wait for the checks, so each one has to work with the previous version of the code too.
- Every night Vercel calls `/api/cron/purge` (`vercel.json`), which removes security log rows older than 90 days and sessions that have ended.
- The variables of `.env.example` are set in the Vercel project. The Neon integration sets `DATABASE_URL` itself, and `DATABASE_URL_UNPOOLED`, the direct address, which the migrations use.

## Critical flows

Each has browser tests in `e2e/`, for the phone and the computer layout:

1. Sign up, sign in, sign out; sign in with a replaced password.
2. Write a new client down, then the same one from a suggestion.
3. Open a day and see the phone and the note.
4. Change an appointment and move it to another week.
5. Delete an appointment and bring it back.
6. Another master neither sees nor changes someone else's appointment (`src/features/diary/`, against a real database).

## Personal data

Everything is in the app's own Postgres database, at Neon in Frankfurt. There is no analytics and no emails.

| Data                                         | Why                          | How long                                                |
| -------------------------------------------- | ---------------------------- | ------------------------------------------------------- |
| Master's email and password hash             | Signing in                   | Until the account is deleted                            |
| Session: IP address and browser              | Keeping the master signed in | 90 days after the last visit, or until sign-out         |
| Clients' names, phones and notes             | The diary itself             | Until the master deletes the appointment or the account |
| Security log: action, account ID, IP address | Investigating a break-in     | 90 days, also after the account is deleted              |

Names, phones, notes and emails never reach the logs.
