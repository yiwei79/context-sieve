# Plan: Standalone Scalability Hardening

**Status:** Implemented through portable watcher and ledger integrity slices
**Date:** 2026-05-01
**Goal:** Improve Context-Sieve as an independent product workspace with scalable, portable, release-quality internals.

## Strategic Boundary

Context-Sieve is a standalone product. Do not integrate it with Syntropy or other sibling workspaces as part of this phase. Optimize for independent quality, portability, and maintainability.

## Highest-Alignment Sequence

1. Validate CI remotely after local commits are pushed. **Implemented.**
2. Replace shell `tail` watching with a Node-native watcher/log reader. **Implemented.**
3. Harden ledger integrity with schema/version and safer write behavior. **Implemented.**
4. Improve CLI quality around status, validation, and review ergonomics.
5. Add npm publish/release automation after runtime portability is stable.
6. Defer larger memory features until the product is release-stable.

## Immediate Slice

Replace the current shell `tail -f` watcher with a portable implementation that:

- uses the existing `LogSource` boundary;
- watches existing and newly created `.log` files;
- starts existing files at EOF, matching tail-like behavior;
- reads newly created files from the beginning;
- tracks offsets per file so only appended bytes are emitted;
- handles partial lines without emitting until a newline is complete;
- has deterministic tests without long sleeps or OS `tail` dependencies.

## Verification

- `npm run harness`
- `npm test`
- `npm run build`
