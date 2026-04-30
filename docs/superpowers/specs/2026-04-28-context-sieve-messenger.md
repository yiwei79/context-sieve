# Design Specification: Context-Sieve Phase 3 (The Messenger)

**Date:** 2026-04-28
**Status:** Implemented with known timeout gap
**Topic:** Intelligent rule extraction via Loopback Prompting

## 1. Goal
Transition from generic rule placeholders to high-signal, semantic lessons by prompting the active AI agent to summarize its own breakthroughs.

## 0. Reconciliation Note
The core Messenger loop is implemented in `src/sieve/messenger.ts`, `src/sieve/processor.ts`, `src/sieve/injector.ts`, and `src/sieve/index.ts`. The remaining gap from this spec is graceful timeout/expiry if the agent ignores the reflection prompt.

## 2. Architecture: Loopback Prompting
The Messenger acts as a stateful coordinator between the `SieveEngine` (detection) and the `Injector` (intervention).

### 2.1 The Reflection Loop
1.  **Detection (SieveEngine):** An ARC (Failure -> Success) is detected.
2.  **Intervention (Messenger):** 
    - Creates a `pending` entry in `ledger.jsonl` with a placeholder rule.
    - Commands `Injector` to add a **Reflection Prompt** to the `.gemini_context`.
3.  **Observation (Watcher):** The Watcher monitors the logs for a specific signal: `SIEVE_RULE: <text>`.
4.  **Extraction (Messenger):** 
    - Captures the `<text>`.
    - Updates the corresponding `pending` entry in the ledger with the real rule.
    - Commands `Injector` to remove the prompt from the context file.

### 2.2 The Reflection Prompt
The injected prompt should be concise and instructional:
> **### 🧠 SIEVE REFLECTION REQUIRED**
> I noticed a breakthrough (Failure -> Success). Please summarize the key lesson as a project invariant.
> **Format:** `SIEVE_RULE: <One sentence summarizing the fix/invariant>`

## 3. Component Details

### 3.1 `Messenger` Class
- **State Management:** Tracks active "Reflection Requests" by timestamp and ID.
- **`requestReflection(id)`:** Triggers the injection of the prompt.
- **`handleLine(line)`:** Parsed by the Watcher. If it starts with `SIEVE_RULE:`, it maps it back to the most recent pending ledger entry.

### 3.2 `SieveEngine` (Extended)
- Moves from a simple Boolean `hasFailure` to a state machine:
    - `IDLE`: Normal watching.
    - `FAILURE_DETECTED`: Waiting for a success signal.
    - `AWAITING_REFLECTION`: Success detected, waiting for agent output.

### 3.3 `Injector` (Extended)
- Must support **ephemeral blocks**: The ability to add/remove the Reflection Prompt without affecting the Verified or Proposed sections.

## 4. Success Criteria
- **Zero Placeholder:** Rules in the ledger are semantic and human-readable.
- **Low Noise:** The Reflection Prompt is removed immediately after the rule is captured.
- **Resilience:** If the agent ignores the prompt, the system times out gracefully without polluting the context.
