# Deviations from the standards

- An appointment's date and time are stored as `date` + `time`, not `timestamptz`: they are wall-clock values of the master's diary. See [0001](../../docs/decisions/0001-appointment-local-time.md). Every other point in time stays `timestamptz`.
- CI has no standards check: its action is in a private repository that this one's CI can't read. See [0002](../../docs/decisions/0002-no-standards-check-in-ci.md). `pnpm standards check` still runs on a computer with access.
- Changes are pushed straight to `main`, without a Pull Request, once `typecheck`, `lint`, `test`, `build` and `e2e` pass; Vercel builds only `main`. There is no staging, Renovate, error or uptime monitoring, data export command, own database backup or restore rehearsal. See [0003](../../docs/decisions/0003-small-launch.md).
