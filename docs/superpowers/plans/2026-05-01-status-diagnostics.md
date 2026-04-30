# Plan: Status Diagnostics

**Status:** Implemented
**Date:** 2026-05-01
**Goal:** Add a read-only command that helps users and release smoke tests verify project wiring.

## Implemented Scope

- Added `context-sieve status`.
- Reports config source/default behavior.
- Reports log source existence and `.log` file counts.
- Reports ledger entry counts by status and diagnostic count.
- Reports context target existence/creatability and strategy.
- Returns a nonzero exit code only when hard errors are found.

## Non-Scope

- No file creation or mutation during status collection.
- No long-running watcher checks.
- No automatic remediation.

## Verification

- `npm test -- src/sieve/status.test.ts src/sieve/cli.test.ts src/sieve/ledger.test.ts`
- `npm run build`
