# Plan: Context Governance and CI Hardening

**Status:** Implemented
**Date:** 2026-05-01
**Goal:** Lock Context-Sieve's context-governance contract before adding more product behavior.

## Architectural Sequence

1. Persist a Context Governance ADR.
2. Add checked-in CI for `npm run harness`, `npm test`, and `npm run build`.
3. Implement a minimal `context-sieve review` workflow for pending ledger entries.
4. Harden ledger operations only where the review workflow proves it is needed.
5. Keep Syntropy integration deferred until Context-Sieve remains independently releasable through a clean CLI or adapter boundary.

## Governance Boundaries

- The ledger is the source of truth.
- Context targets are derived output and should be rehydrated from ledger state.
- Pending lessons are visible as proposed lessons, but must not become verified invariants without explicit review or a `SIEVE_RULE:` signal.
- Default behavior stays provider-neutral.
- Legacy Gemini behavior remains explicit compatibility behavior, not product identity.

## Execution Checklist

- [x] Add Context Governance ADR.
- [x] Add dedicated GitHub Actions CI.
- [x] Add `context-sieve review` list/approve/reject/edit MVP.
- [x] Update `STATE.md`, `ROADMAP.md`, `TODO.md`, and user docs.
- [x] Verify with `npm run harness`, `npm test`, and `npm run build`.
