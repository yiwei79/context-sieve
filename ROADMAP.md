# Context-Sieve Roadmap

This document outlines the evolutionary phases of the **Context-Sieve** product.

Last reconciled: 2026-05-01.

## Phase 1: Live Log Tailing - Complete

**Goal:** Transition from mock simulation to a functional background daemon.

- [x] Implement `Watcher` class for live `.log` ingestion.
- [x] Integrate real-time log ingestion into the main loop.
- [x] Cover watcher behavior with Vitest.
- [x] Support currently discovered `.log` files in the watched directory.
- [x] Replace shell/tail behavior with a portable watcher before standalone binary release.

## Phase 2: Ledger & Tiered Injection - Core Complete, CLI Deferred

**Goal:** Store discovered rules durably and expose proposed vs approved context separately.

- [x] Implement JSONL `Ledger` storage.
- [x] Support `pending`, `approved`, and `rejected` statuses.
- [x] Render Verified Invariants and Proposed Lessons from the ledger.
- [x] Persist local project memory under `.sieve/memory.jsonl`.
- [x] Implement `context-sieve review` CLI.
- [x] Add edit/approve/reject review flow.
- [x] Add schema versioning, diagnostics, and atomic rewrites for ledger updates.
- [ ] Watch ledger changes and rehydrate context after external status updates.
- [ ] Add ignore/noise suppression rules.

## Phase 3: Messenger Loopback - Complete

**Goal:** Replace placeholder rules with semantic lessons extracted from the active agent session.

- [x] Implement `SieveEngine` state machine.
- [x] Fix sticky `AWAITING_REFLECTION` failure transition.
- [x] Add ephemeral reflection prompt support in `Injector`.
- [x] Implement stateful `Messenger` request tracking.
- [x] Integrate `SIEVE_RULE:` extraction into daemon loop.
- [x] Add timeout/expiry handling for ignored reflection prompts.

## Phase 4: Adapter & Distribution Hardening - Current

**Goal:** Make Context-Sieve provider-neutral and independently releasable.

- [x] Define config schema for log sources, context targets, ledger path, and mode.
- [x] Add log-source boundary with provider-neutral defaults and explicit legacy Gemini config.
- [x] Add `ContextTarget` boundary for `.sieve/context.md`, safe managed-block targets such as `AGENTS.md`, and legacy `.gemini_context`.
- [x] Refactor `src/sieve/index.ts` away from hardcoded `.gemini/logs/`.
- [x] Refactor `src/sieve/injector.ts` away from `.gemini_context` as the default product target.
- [x] Add Codex/OpenCode-compatible tests for default context hydration.
- [x] Add CLI/config ergonomics for selecting default vs legacy profiles.
- [x] Add `context-sieve status` diagnostics for project wiring.
- [x] Add deterministic product harness for context-governance scenarios.
- [x] Add checked-in GitHub Actions CI for this dedicated repo.
- [x] Add Node-native portable watcher with per-file offset tracking.
- [x] Add npm package smoke gates for tarball contents, built CLI, and local install.
- [ ] Add npm publish and standalone binary release workflow.

## Phase 5: Shared Memory - Future

**Goal:** Support cross-project and organizational context memory.

- [ ] Sync local memory with `~/.sieve/global.json` persona.
- [ ] Add organization-level Sieve Hub for shared architectural invariants.
- [ ] Add visual dashboard for project context health.
