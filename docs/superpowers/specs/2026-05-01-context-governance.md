# ADR: Context Governance

**Date:** 2026-05-01
**Status:** Accepted
**Topic:** Rules for turning agent breakthroughs into durable project context

## Decision

Context-Sieve treats the ledger as the durable source of truth and all context target files as derived projections. Agent-observed failure-to-success arcs may create pending lessons, but only approved ledger entries may hydrate as verified invariants.

## Lifecycle

- New ledger entries use `schema_version: 1`.
- `pending`: A proposed lesson that may be useful but has not been trusted yet.
- `approved`: A verified invariant that is safe to hydrate into the verified section.
- `rejected`: A lesson that should not influence agent behavior.
- Expired reflection requests are represented as rejected placeholder entries until a future ledger migration introduces a dedicated status.

## Hydration Rules

- Approved entries render under `Verified Invariants`.
- Pending entries render under `Proposed Lessons` with an explicit caution.
- Rejected entries do not hydrate into agent context.
- Reflection prompts are ephemeral and must be cleared before refreshed context is written.
- Managed-block targets such as `AGENTS.md` may only replace the Context-Sieve managed block and must preserve human-authored content.

## Review Rules

- Review commands operate on pending entries.
- `approve` promotes a pending entry to an approved invariant.
- `reject` removes a pending entry from future context hydration.
- `edit` may refine a pending entry without changing its trust status.
- Every review mutation must rehydrate configured context targets from the ledger.
- Review mutations must fail explicitly when an ID is missing or duplicated.
- Malformed ledger lines are reported as diagnostics and skipped rather than crashing context hydration.

## Adapter Rules

- Default configuration uses `.sieve/logs`, `.sieve/context.md`, and `.sieve/memory.jsonl`.
- `AGENTS.md` is supported through a managed-block target.
- Gemini paths are legacy compatibility paths and require explicit profile/config selection.
- Context-Sieve must remain independently releasable and must not depend on Syntropy internals.

## Consequences

- The product harness is a contract test for these governance rules.
- CI must run the harness before tests and build.
- Future Syntropy integration should call Context-Sieve through CLI or adapter boundaries rather than importing private internals.
