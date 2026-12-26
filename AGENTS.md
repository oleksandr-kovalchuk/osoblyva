<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Standards: nextjs

- Stack: [stack.md](docs/standards/nextjs/stack.md); before adding or setting up a library, read its section there and check [versions.json](docs/standards/nextjs/versions.json).
- Rules: [.claude/rules/standards/](.claude/rules/standards/); Claude Code loads them, other agents read them there.

## Project

Osoblyva is a diary for beauty masters who work alone: a week on one screen, a client written down in a few taps. The interface is in Ukrainian and addresses the master informally; the documentation is in English.

- What and why: [design](docs/superpowers/specs/2026-12-26-diary-design.md), [mockup](docs/superpowers/specs/2026-12-26-diary-mockup.html), [plan](docs/superpowers/plans/2026-12-26-diary.md). Where they differ, the design wins.
- Deviations: [.claude/rules/deviations.md](.claude/rules/deviations.md), reasons in [docs/decisions/](docs/decisions/).
- Layers: `app` -> `views` -> `features` -> `shared`.
- Mobile first; the desktop layout starts at 1024 px (`lg`). The server sends both layouts of a day and CSS shows one. Touch targets are at least 44 px. Light theme only.
- Appointments hold other people's personal data: names, phones and notes never reach logs, and neither does a Drizzle error's message, which contains the query's values.
- The open week, day, month and form live in the address; they are opened and closed only through `useDiaryLocation`, which keeps "Back" working.
- Production: Vercel and Neon, see [README.md](README.md#production). Migrations reach it before the checks finish, so each has to work with the previous code.
- E2E tests run on port 3100 with the database `osoblyva_e2e`, on the last `pnpm build`.
- Commit or push only when the owner asks. No co-author lines and no mention of AI tools in commits.
