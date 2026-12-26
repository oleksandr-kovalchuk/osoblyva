# Особлива

A diary for beauty masters: the whole week on one screen, a client written down in a few taps.

- `pnpm dev`: the dev server
- `pnpm test`: unit and component tests
- `pnpm build`, then `pnpm start`: the production build
- `pnpm e2e`: browser tests with accessibility and JS size checks, on the production build. First run `pnpm build`, stop `pnpm dev` (it holds the same port) and, once per machine, run `pnpm exec playwright install chromium`
