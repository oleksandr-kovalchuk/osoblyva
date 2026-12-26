# 0002: CI has no standards check

Date: 2026-12-26

## Decision

The `peppernode/dev-standards` step is removed from `ci.yml`. This deviates from the standards' requirement to run their check in every Pull Request.

## Why

The standards' repository is private and belongs to another owner, so GitHub can't download it here. Because of this the whole job failed, before its first step.

## Consequences

- The other checks stay in CI.
- Nothing will point out changes in the standards by itself: `pnpm standards check` is run by hand on a computer that has access to them.
- If the standards become available to this repository, the step comes back.
