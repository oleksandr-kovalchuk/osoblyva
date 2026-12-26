# 0001: An appointment's time is stored as `date` + `time`

Date: 2026-12-26

## Decision

`appointment.date` has the type `date`, and `appointment.time` the type `time` without a time zone. This deviates from the standards' rule "Time is stored as `timestamptz`".

## Why

The appointment "12 January, 10:00" means ten o'clock on the master's clock. In a paper diary it doesn't change when the master moves or the clocks change. With `timestamptz`, the same appointment would then show a different hour.

## Consequences

- Appointments are compared and sorted by `date` and `time`, without time zones.
- "Today" is set by the device's clock.
- Reminders, if they appear, will need the master's time zone as a separate field.
- `created_at`, `updated_at` and the security log stay `timestamptz`.
