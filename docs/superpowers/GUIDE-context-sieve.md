# User Guide: Context-Sieve (Daemon Sentinel)

The **Context-Sieve** is a background sentinel that captures "Aha!" moments from your AI agent sessions and transforms them into permanent architectural rules.

## 1. The Core Concept: Success-after-Failure
The Sieve doesn't just record every change. It looks for a specific semantic pattern in your logs:
1. **Failure State:** A test fails or an error is logged.
2. **Intervention:** The agent makes a code change.
3. **Success State:** The test passes.

When this "Arc" is detected, the Sieve extracts the lesson and saves it.

## 2. Installation & Setup
Currently, the Sieve lives in the `superpowers-lab` workspace.

```bash
cd superpowers-lab
npm install
```

## 3. Running the Sentinel
To start the daemon (currently in simulation mode for demonstration):

```bash
npm run dev
```

### What happens?
- The **SieveEngine** begins watching your log stream.
- It detects the breakthrough (the "Arc").
- The **Injector** automatically creates or updates `.gemini_context`.

## 4. How it prevents Context Rot
The next time you (or another agent) start a session in this workspace, the AI will automatically read the `.gemini_context` file. It will see:

```markdown
### CONTEXT-SIEVE: ACTIVE PROJECT INVARIANTS
- Always use connectSafe() in Auth to prevent race conditions.
```

The agent is now "pre-aligned" with the project's living history, preventing it from repeating past mistakes.

## 5. File Map
- `src/sieve/processor.ts`: The logic that detects the breakthrough arcs.
- `src/sieve/ledger.ts`: The hybrid storage for rules.
- `src/sieve/injector.ts`: The tool that hydrates the agent's context.
- `src/sieve/index.ts`: The daemon entry point.

## 6. Next Steps
- **Real Tailing:** Replace the mock stream in `index.ts` with a real `tail -f` on `.gemini/logs/`.
- **The Negotiator:** Implement the interactive CLI step to confirm rules before they are injected.
- **Global Persona:** Configure `ledger.ts` to sync with your `~/.sieve/global.json`.
