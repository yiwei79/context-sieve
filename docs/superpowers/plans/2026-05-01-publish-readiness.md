# Plan: Publish Readiness

**Status:** Active
**Date:** 2026-05-01
**Goal:** Make Context-Sieve provably installable before publishing it to npm.

## Current Truth

- Context-Sieve is not published to npm yet.
- It is not globally installable from npm yet.
- The package boundary smoke gate is implemented locally but must be committed, pushed, and validated in CI.

## Sequence

1. Commit the package smoke gate.
2. Push and validate remote CI with `npm run smoke:package` included.
3. Add an install smoke gate that runs `npm pack`, installs the tarball into a temporary project, and runs `context-sieve status` from the installed package bin. **Implemented locally.**
4. Add install smoke to CI after package smoke. **Implemented locally.**
5. Only after both package and install smoke pass locally and remotely, add npm publish automation.

## Publish Non-Goals For This Slice

- Do not publish to npm yet.
- Do not add release tokens or npm secrets yet.
- Do not change package name/version policy without an explicit release decision.
