# Context-Sieve Bootstrap

Context-Sieve is an independent product repo nested inside `FunProjects` for local convenience. Treat this directory as its own repository.

## Read Order

1. `AGENTS.md`
2. `STATE.md`
3. `README.md`
4. `ROADMAP.md`
5. `TODO.md`

## Commands

```bash
npm install
npm run harness
npm test
npm run build
npm run smoke:package
npm run smoke:install
```

## Source Map

| Concern | Path |
| --- | --- |
| CLI entry | `src/sieve/index.ts` |
| CLI commands | `src/sieve/cli.ts` |
| Package smoke | `scripts/package-smoke.js` |
| Install smoke | `scripts/install-smoke.js` |
| Status diagnostics | `src/sieve/status.ts` |
| Daemon runtime | `src/sieve/daemon.ts` |
| Product harness | `src/sieve/harness.ts` |
| Context governance ADR | `docs/superpowers/specs/2026-05-01-context-governance.md` |
| Failure/success processing | `src/sieve/processor.ts` |
| Persistent ledger | `src/sieve/ledger.ts` |
| Context injection | `src/sieve/injector.ts` |
| Config defaults/loading | `src/sieve/config.ts` |
| Context target adapters | `src/sieve/contextTarget.ts` |
| Log source adapters | `src/sieve/logSource.ts` |
| Reflection/messenger loop | `src/sieve/messenger.ts` |
| Log watching | `src/sieve/watcher.ts` |

## Current Cleanup Need

`STATE.md`, `ROADMAP.md`, and `TODO.md` are reconciled as of 2026-05-01. Keep them updated when changing phase boundaries so future agents can resume from one clear product state.
