# Plan: Ledger Integrity Hardening

**Status:** Implemented
**Date:** 2026-05-01
**Goal:** Make the JSONL ledger safer without adding a premature migration framework.

## Implemented Scope

- Added `LEDGER_SCHEMA_VERSION = 1` for newly created ledger entries.
- Preserved existing local entries that predate `schema_version` when they otherwise match the ledger shape.
- Added atomic rewrite behavior for review/update flows using temp-file write plus rename.
- Added malformed-line diagnostics through `Ledger.getDiagnostics()`.
- Preserved malformed lines during valid-entry rewrites so diagnostics are not silently erased.
- Made missing and duplicated update IDs explicit errors instead of silent no-ops.
- Surfaced ledger diagnostics in `context-sieve review` listing output.

## Deliberate Non-Scope

- No multi-version migration framework yet.
- No remote/global ledger sync.
- No external ledger watcher yet.

## Verification

- `npm test -- src/sieve/ledger.test.ts src/sieve/cli.test.ts src/sieve/daemon.test.ts src/sieve/harness.test.ts`
- `npm run build`
