# Plan: Package Smoke Release Readiness

**Status:** Implemented
**Date:** 2026-05-01
**Goal:** Add a repeatable npm package smoke gate before publish automation.

## Finding

The initial `npm pack --dry-run --json` package contained source files, tests, docs, `.github`, and compiled test artifacts. That made the npm boundary too broad for a standalone CLI package.

## Implemented Scope

- Added package `files` allowlist for `dist/`, `README.md`, and `LICENSE`.
- Added `prepack` so npm packing builds `dist/` first.
- Excluded tests and product harness sources from `tsc` build output.
- Added `scripts/package-smoke.js` and `npm run smoke:package`.
- Added `scripts/install-smoke.js` and `npm run smoke:install`.
- Package smoke verifies required package files, rejects source/docs/CI/test artifacts, checks the CLI shebang, and runs built `context-sieve status` from a temp workspace.
- Install smoke packs the tarball, installs it into a temp project, and runs `context-sieve status` from the installed bin.
- Added package and install smoke to GitHub Actions CI after build.

## Verification

- `npm run smoke:package`
- `npm run smoke:install`
- `npm run harness`
- `npm test`
- `npm run build`

## Next Release Step

Add publish/release automation only after these smoke gates are passing locally and remotely.
