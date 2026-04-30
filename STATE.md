# Context-Sieve: Resumable State Ledger

This file tracks the current state of the **Context-Sieve** product development. **Any agent initializing this workspace MUST read this file to resume context.**

Last reconciled: 2026-05-01.

## Current Status

- **Phase:** Phase 4: Adapter & Distribution Hardening.
- **Environment:** Dedicated product repository (`yiwei79/context-sieve`) nested locally inside `FunProjects`.
- **Current Branch:** `main`.
- **Verification:** GREEN locally with `npm run harness`, `npm test`, `npm run build`, `npm run smoke:package`, and `npm run smoke:install`.
- **Repo Hygiene:** `node_modules/` is no longer tracked; local install remains on disk and `.gitignore` excludes generated state.

## Completed Milestones

1. **Phase 1: Live Log Watching**
   - Implemented `Watcher` for live `.log` ingestion.
   - Main loop ingests real-time data from configured log sources; the provider-neutral default is `.sieve/logs`.
   - Watcher behavior is covered by `src/sieve/watcher.test.ts`.
2. **Phase 2: Ledger & Tiered Injection**
   - Implemented `Ledger` JSONL storage for `pending`, `approved`, and `rejected` rules.
   - Added `Injector.injectFromLedger()` with Verified Invariants and Proposed Lessons sections.
   - Added project-local ledger defaulting to `.sieve/memory.jsonl`.
   - **Not implemented yet:** ledger external-change watcher.
3. **Phase 3: Messenger Loopback**
   - Implemented `SieveEngine` state machine: `IDLE -> FAILURE_DETECTED -> AWAITING_REFLECTION`.
   - Fixed global failure transition while awaiting reflection.
   - Implemented stateful `Messenger` request IDs and `SIEVE_RULE:` extraction.
   - Implemented ephemeral reflection prompt support in `Injector`.
   - Integrated Messenger into the daemon loop in `src/sieve/index.ts`.
   - Implemented reflection timeout/expiry so stale prompts are removed and placeholder ledger entries are rejected.
4. **Productization Baseline**
   - Added npm package shape and `bin` mapping for `context-sieve`.
   - Added path resolution relative to `process.cwd()` for local project state.
   - Removed tracked dependencies from git history moving forward.
5. **Phase 4 Adapter Baseline**
   - Added `src/sieve/config.ts` with `loadConfig()`, provider-neutral defaults, and explicit legacy Gemini config.
   - Added `src/sieve/logSource.ts` as the log-source adapter boundary.
   - Added `src/sieve/contextTarget.ts` as the context-target adapter boundary.
   - Refactored `src/sieve/index.ts` to use configured log sources instead of hardcoded `.gemini/logs/`.
   - Refactored `src/sieve/injector.ts` to hydrate configured context targets instead of defaulting to `.gemini_context`.
   - Added tests proving default config does not depend on Gemini paths and that `AGENTS.md` can be updated safely via managed block.
6. **Phase 4 CLI/Profile Ergonomics**
   - Added `src/sieve/cli.ts` with `context-sieve init --profile default` and `context-sieve init --profile legacy-gemini`.
   - Added runtime `context-sieve --profile legacy-gemini` override for one-off legacy runs.
   - Added `src/sieve/daemon.ts` so CLI parsing can be tested without starting file watchers.
7. **Phase 4 Product Harness Scaffold**
   - Added `src/sieve/harness.ts` with deterministic product-contract scenarios.
   - Added `src/sieve/harness.test.ts` so unit verification fails if the product contract regresses.
   - Harness covers default context hydration, managed `AGENTS.md` blocks, explicit legacy Gemini behavior, reflection timeout cleanup, and pending-rule trust boundaries.
8. **Phase 4 Context Governance and CI**
   - Accepted `docs/superpowers/specs/2026-05-01-context-governance.md` as the current governance ADR.
   - Added `.github/workflows/ci.yml` for `npm run harness`, `npm test`, and `npm run build`.
   - Added `context-sieve review` list/edit/approve/reject for pending ledger entries.
   - Review mutations rehydrate configured context targets from ledger state.
9. **Phase 4 Portable Watcher**
   - Replaced shell `tail -f` process spawning with a Node-native `chokidar` watcher.
   - Existing log files start at EOF; new log files are read from creation.
   - Per-file offsets and partial-line buffers prevent duplicate or partial-line emission.
10. **Ledger Integrity Hardening**
   - Added schema version `1` to new ledger entries while tolerating otherwise-valid pre-version local entries.
   - Added atomic temp-file-plus-rename rewrites for review/update flows.
   - Added malformed-line diagnostics through `Ledger.getDiagnostics()` and surfaced them in `context-sieve review`.
   - Malformed lines are preserved during valid-entry rewrites instead of being silently erased.
   - Missing and duplicated update IDs now fail explicitly.
11. **Remote CI Validation**
   - Pushed through `6de6c2f` and validated GitHub Actions run `25194465303` successfully on `main`.
   - Pushed through `0922646` and validated GitHub Actions run `25194728895` successfully on `main`.
   - Current CI annotation: GitHub reports Node.js 20 action runtime deprecation for `actions/checkout@v4` and `actions/setup-node@v4`; update actions when Node 24-compatible releases are available.
12. **Status Diagnostics**
   - Added `src/sieve/status.ts` and `context-sieve status` for read-only health reporting.
   - Status reports config source/defaults, log source existence and `.log` counts, ledger counts/diagnostics, and context target writability/strategy.
   - Hard status errors set a nonzero exit code; warnings do not.
13. **Package Smoke Gate**
   - Added package `files` allowlist and `prepack` build hook.
   - Excluded tests and harness sources from TypeScript build output.
   - Added `scripts/package-smoke.js` and `npm run smoke:package` to verify tarball contents and built CLI behavior.
   - Added `scripts/install-smoke.js` and `npm run smoke:install` to install the packed tarball in a temp project and run `context-sieve status` from the installed bin.
   - Added package and install smoke to GitHub Actions CI.

## Active Phase 4 Boundary

The next product work is provider-neutral adapter hardening. Gemini behavior must remain available as a legacy adapter, but it should not define the product identity.

Current defaults:

1. Logs: `.sieve/logs` via a portable tail-like log source adapter.
2. Context: `.sieve/context.md` with replace strategy.
3. Ledger: `.sieve/memory.jsonl`.
4. Reflection timeout: `300000` ms.

Legacy Gemini support is available through explicit config, not default product identity.

Remaining priority order:

1. Add npm publish workflow/manual release checklist.
2. Watch ledger changes and rehydrate context after external status updates.
3. Improve review/status formatting and config validation UX.

## Technical Context for Next Agent

- **Primary Source:** `src/sieve/index.ts`, `src/sieve/cli.ts`, `src/sieve/status.ts`, `src/sieve/daemon.ts`, `src/sieve/harness.ts`, `src/sieve/messenger.ts`, `src/sieve/processor.ts`, `src/sieve/injector.ts`, `src/sieve/ledger.ts`, `src/sieve/watcher.ts`, `scripts/package-smoke.js`, `scripts/install-smoke.js`, `docs/superpowers/specs/2026-05-01-context-governance.md`, `docs/superpowers/plans/2026-05-01-ledger-integrity-hardening.md`.
- **Current Key Loop:** Detection (`SieveEngine`) -> Prompt (`Injector`) -> Signal (`Messenger`) -> Update (`Ledger`) -> Hydrate (`Injector`).
- **Current adapter defaults:** `src/sieve/config.ts` defaults to `.sieve/logs` and `.sieve/context.md`; legacy `.gemini/logs` and `.gemini_context` are explicit config choices.
- **Planning Constraint:** Do not wire Syntropy or root-local paths into this product. Keep Context-Sieve independently releasable.
