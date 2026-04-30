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
npm test
npm run build
```

## Source Map

| Concern | Path |
| --- | --- |
| CLI entry | `src/sieve/index.ts` |
| Failure/success processing | `src/sieve/processor.ts` |
| Persistent ledger | `src/sieve/ledger.ts` |
| Context injection | `src/sieve/injector.ts` |
| Reflection/messenger loop | `src/sieve/messenger.ts` |
| Log watching | `src/sieve/watcher.ts` |

## Current Cleanup Need

`STATE.md`, `ROADMAP.md`, and `TODO.md` currently describe different phase boundaries. Reconcile those before major feature work so future agents can resume from one clear product state.
