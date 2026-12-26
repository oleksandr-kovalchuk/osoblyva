# Osoblyva, stage 2: the launch on the internet

Date: 2026-12-26. Status: approved by the owner on 2026-12-26.

The first stage is described in [2026-12-26-diary-design.md](2026-12-26-diary-design.md). **[my decision]** marks a proposal by Claude, not the owner's words. Interface texts are quoted in Ukrainian, with a translation in brackets.

## Why

The app is ready, but it works only on the developer's computer. A master has to be able to open it on their phone by a link. Right now that is one person, later possibly 2–3.

## What the owner decided

- Everything is free: Vercel Hobby and Neon Free.
- The `oleksandr-kovalchuk/osoblyva` repository is public, we push straight to `main`.
- Sign-up is open. There are no emails; the owner replaces a forgotten password with the command.
- Claude sets Vercel up through MCP.
- The Neon database is created with a button in Vercel, without a separate Neon account.
- We don't do: our own database backups, emails about failures, a test copy of the app, a privacy page.

## How we chose

| Option                                     | Price            | What is missing                                                                   |
| ------------------------------------------ | ---------------- | --------------------------------------------------------------------------------- |
| **A. Everything free**, the owner's choice | $0               | The database can be restored only 6 hours back; Vercel may switch the project off |
| B. Vercel free, Neon paid                  | about $1–3/month | The same grey area at Vercel                                                      |
| C. Both paid                               | from $20/month   | Expensive for one person                                                          |

Free Vercel is allowed for "personal or non-commercial use". The rules don't explain whether a master's work diary fits. If the app becomes paid, we move to C.

## What there will be

- **Address:** `osoblyva-app.vercel.app`, since `osoblyva.vercel.app` is taken. **[my decision]**
- **The app and the database** are in Frankfurt, Postgres 18. The database is tied to the Vercel account: removing the Neon integration in Vercel erases it together with the appointments. It can be moved to a separate Neon account only by copying the data.
- **The first opening after a break** takes a little longer: the free database falls asleep after 5 minutes of silence.
- **Updates:** we build only `main`. A new version reaches the site after the checks on GitHub have passed. Every migration is compatible with the previous code, so the previous version can be brought back in a few minutes. **[my decision]**
- **A daily job** erases security log rows older than 90 days and sessions that have ended. It accepts only requests with the secret.
- **The visitor's IP** for the counter of sign-in attempts comes from the header Vercel sets.
- **Replacing a password in the real database:** the same command with an explicit flag. It says that this is the real database and asks for a confirmation. Without the flag it works with the local one.
- **Secrets** are new and only in Vercel. We don't write them to the project's files.

## Small fixes from the first stage **[my decision]**

- The sign-up limit says "Зачекай хвилину" (Wait a minute), although it lasts an hour.
- Keyboard focus is lost after "Сьогодні" (Today).
- "Back" can open the old day after an appointment has been moved.
- The hidden buttons for screen readers are in English.

## Deviations from the template

Record in `.claude/rules/deviations.md`: pushing straight to `main`; no staging, Renovate, monitoring, data export command or quarterly restore check.

## Order of work

1. Code: the settings for Vercel, the database connection, the IP, the daily job, replacing a password in the real database, the small fixes. Each change with a test.
2. The project in Vercel: the repository, the secrets, updates after the checks. The owner restarts VS Code.
3. The Neon database: we create it in Vercel, which fills in the addresses itself.
4. The first launch and a check on the master's phone.

## Done when

1. On the master's phone, at the real address, it's possible to sign up, sign in, write a client down and call them. The app is added to the home screen, and the keyboard doesn't cover the "Записати" (Write down) button.
2. A version that hasn't passed the checks doesn't reach the site.
3. The daily job has run.
4. A password in the real database has been replaced by the command.
5. Appointments can't be seen without a sign-in or from someone else's account.
