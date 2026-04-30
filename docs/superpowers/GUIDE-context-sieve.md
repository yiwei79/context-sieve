# User Guide: Context-Sieve (Daemon Sentinel)

The **Context-Sieve** is a background sentinel that captures "Aha!" moments from your AI agent sessions and transforms them into permanent architectural rules.

## 1. The Core Concept: Success-after-Failure
The Sieve doesn't just record every change. It looks for a specific semantic pattern in your logs:
1. **Failure State:** A test fails or an error is logged.
2. **Intervention:** The agent makes a code change.
3. **Success State:** The test passes.

When this "Arc" is detected, the Sieve extracts the lesson and saves it.

## 2. Installation & Setup
The canonical Sieve lives in the `context-sieve-repo` workspace.

```bash
cd context-sieve-repo
npm install
```

## 3. Running the Sentinel
To start the daemon in the current implementation:

```bash
npm run dev
```

To initialize a config profile:

```bash
context-sieve init --profile default
context-sieve init --profile legacy-gemini
```

To run once with a profile override without writing config:

```bash
context-sieve --profile legacy-gemini
```

To verify the product contract without real watchers or external agents:

```bash
npm run harness
```

To verify the npm package boundary and built CLI:

```bash
npm run smoke:package
npm run smoke:install
```

To review pending lessons:

```bash
context-sieve review
context-sieve review edit <id> "Refined rule text"
context-sieve review approve <id>
context-sieve review reject <id>
```

To inspect project wiring:

```bash
context-sieve status
```

### What happens?
- The **Watcher** reads appended lines from the current log source with a portable Node-native file watcher. Today this defaults to `.sieve/logs`.
- The **SieveEngine** detects the breakthrough arc.
- The **Messenger** injects a reflection prompt and waits for `SIEVE_RULE: <lesson>`.
- The **Ledger** stores the extracted lesson as versioned JSONL and reports malformed lines during review.
- The **Review CLI** lets humans edit, approve, or reject pending lessons.
- The **Status CLI** reports project wiring and ledger health without mutating files.
- The **Injector** hydrates the current context target. Today this defaults to `.sieve/context.md`; `AGENTS.md` can be used with a managed block, and `.gemini_context` is available as a legacy target.

## 4. How it prevents Context Rot
The next time you (or another agent) start a session in this workspace, the AI reads the configured high-signal context target. The provider-neutral default is `.sieve/context.md`; `AGENTS.md` is safe when configured with the managed-block strategy.

Example hydrated context:

```markdown
### CONTEXT-SIEVE: ACTIVE PROJECT INVARIANTS
- Always use connectSafe() in Auth to prevent race conditions.
```

The agent is now "pre-aligned" with the project's living history, preventing it from repeating past mistakes.

## 5. File Map
- `src/sieve/processor.ts`: The logic that detects the breakthrough arcs.
- `src/sieve/status.ts`: Read-only project health diagnostics.
- `scripts/package-smoke.js`: npm tarball and built CLI smoke gate.
- `scripts/install-smoke.js`: local tarball install smoke gate.
- `src/sieve/ledger.ts`: The hybrid storage for rules.
- `src/sieve/injector.ts`: The tool that hydrates the agent's context.
- `src/sieve/messenger.ts`: The loopback prompt coordinator for semantic rule extraction.
- `src/sieve/daemon.ts`: The daemon loop and reflection expiry coordinator.
- `src/sieve/harness.ts`: Deterministic product-contract scenarios.
- `docs/superpowers/specs/2026-05-01-context-governance.md`: Current governance ADR.
- `src/sieve/watcher.ts`: The portable `.log` file watching implementation.
- `src/sieve/index.ts`: The daemon entry point.

## 6. Next Steps
- **Distribution Hardening:** Add npm publish and standalone release paths.
- **Ledger Reactivity:** Watch ledger updates and rehydrate context after external status changes.
- **Status UX:** Improve review/status formatting and config validation UX.
