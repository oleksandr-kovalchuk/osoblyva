# Deviations from the standards

- An appointment's date and time are stored as `date` + `time`, not `timestamptz`: they are wall-clock values of the master's diary. See [0001](../../docs/decisions/0001-appointment-local-time.md). Every other point in time stays `timestamptz`.
