# Context-Sieve TODO

Last reconciled: 2026-05-01.

## Current: Phase 4 Adapter & Distribution Hardening

- [x] Reconcile `STATE.md`, `ROADMAP.md`, and `TODO.md` with implemented code.
- [x] Define the config shape for log sources, context targets, ledger path, and mode.
- [x] Add tests for Codex/OpenCode-compatible context targets.
- [x] Add tests for legacy Gemini log/context adapter behavior.
- [x] Refactor `src/sieve/index.ts` to select log sources from config instead of hardcoding `.gemini/logs/`.
- [x] Refactor `src/sieve/injector.ts` to hydrate configurable targets instead of defaulting to `.gemini_context`.
- [x] Update README and user guide after adapter behavior is implemented.
- [x] Add CLI/config ergonomics for selecting default vs legacy profiles.
- [x] Add deterministic product harness for context-governance scenarios.
- [x] Add checked-in GitHub Actions CI for the dedicated repo.
- [x] Replace shell `tail` watcher with Node-native portable watcher.
- [x] Harden ledger integrity with schema/version metadata and safer writes.
- [x] Add `context-sieve status` for config, ledger, and context target health.
- [x] Add npm package smoke gates for tarball contents, built CLI, and local install.
- [ ] Add npm publish and standalone binary release workflow.

## Deferred Phase 2/3 Hardening

- [x] Implement `context-sieve review` CLI.
- [x] Add edit/approve/reject flow for pending ledger entries.
- [ ] Watch ledger updates and rehydrate context after external status changes.
- [ ] Improve review/status formatting and config validation UX.
- [ ] Add ignore/noise suppression patterns.

## Completed

- [x] Implement `SieveEngine` state machine.
- [x] Fix failure detection while awaiting reflection.
- [x] Implement `Injector` ephemeral reflection blocks.
- [x] Implement stateful `Messenger` request tracking.
- [x] Integrate Messenger loopback into the daemon.
- [x] Add `context-sieve init --profile ...` and runtime `--profile` selection.
- [x] Add timeout/expiry handling for ignored reflection prompts.
- [x] Add `npm run harness` product-contract verification.
- [x] Add Context Governance ADR.
- [x] Add standalone scalability hardening plan.
- [x] Validate remote GitHub Actions CI on `main`.
- [x] Remove tracked `node_modules/` from the repo index.
