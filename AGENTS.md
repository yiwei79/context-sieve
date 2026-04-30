# Context-Sieve Agent Instructions

Context-Sieve is the canonical independent product repo for durable agent context memory. It is nested inside `FunProjects` for local convenience, but it owns its own git history, CI, release process, and product state.

## Read First

1. `BOOTSTRAP.md`
2. `STATE.md`
3. `README.md`
4. `ROADMAP.md`
5. `TODO.md`

## Rules

1. Run git commands from `context-sieve-repo/`, not from the `FunProjects` root, when working on this product.
2. Do not depend on `Syntropy/`, `superpowers-lab/`, or root-local absolute paths.
3. Move the product toward generic agent-log adapters. Gemini log support can exist, but it should not be the default identity.
4. Prefer `AGENTS.md`/Codex/OpenCode-compatible context targets for new work.
5. Reconcile `STATE.md`, `ROADMAP.md`, and `TODO.md` before major feature work.

## Verification

```bash
npm run harness
npm test
npm run build
npm run smoke:package
npm run smoke:install
```
