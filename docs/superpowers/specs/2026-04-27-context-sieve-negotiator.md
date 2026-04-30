# Design Specification: Context-Sieve Phase 2 (The Negotiator)

**Date:** 2026-04-27
**Status:** Partially implemented; CLI review deferred
**Topic:** Human-in-the-loop validation via Reactive Ledger

## 1. Goal
Implement a cross-platform "Negotiation" layer that allows users (and AI agents) to review, edit, and approve discovered rules before they are codified as project invariants.

## 0. Reconciliation Note
The ledger and tiered injection pieces are implemented. The `context-sieve review` CLI, edit/approve/reject terminal flow, and ledger external-change watcher are not implemented yet and are deferred until after the Phase 4 adapter/config boundary is stable.

## 2. Architecture: The Reactive Ledger
Instead of a direct `Watcher -> Injector` pipeline, we introduce a stateful `Ledger` that decouples detection from injection.

### 2.1 The Ledger File (`.sieve/ledger.jsonl`)
The ledger is a JSONL file that serves as the "API" for both CLI and GUI platforms.
```json
{
  "id": "uuid-v4",
  "rule": "Always use 'connectSafe' in Auth module.",
  "status": "pending",
  "created_at": "ISO-8601",
  "metadata": {
    "source_arc": ["log line 1", "log line 2"],
    "confidence": 0.8
  }
}
```
**Statuses:**
- `pending`: Detected but not yet verified. Injected as a "Proposed Lesson."
- `approved`: Verified by human or agent. Injected as a "Verified Invariant."
- `rejected`: Ignored. Not injected.

### 2.2 Dual-Section Injection
The `Injector` will manage the `.gemini_context` file by maintaining two distinct Markdown headers:
- `### 🛡️ Verified Invariants`: High-signal, approved rules.
- `### 🧪 Proposed Lessons`: Experimental insights waiting for review.

### 2.3 Interaction Flows
- **Detection Flow:** `Watcher` -> `SieveEngine` -> `Ledger` (write `pending`) -> `Injector` (update Proposed).
- **Review Flow (CLI):** User runs `sieve review` -> Interactive CLI (Inquirer) -> `Ledger` (update status) -> `Injector` (update both sections).
- **Review Flow (GUI/Codex):** App watches `ledger.jsonl` -> Notifies user -> User clicks "Approve" -> App updates `ledger.jsonl` -> Sieve `Watcher` detects file change -> `Injector` (update both sections).

## 3. Component Details

### 3.1 `Ledger` Class
- Responsibility: Read/write to `.sieve/ledger.jsonl`.
- Methods: `add(rule)`, `updateStatus(id, status)`, `getAll()`.

### 3.2 `Negotiator` Class (CLI)
- Responsibility: Handle the terminal-based review UI.
- Dependencies: `inquirer`.

### 3.3 `SieveWatcher` (Extended)
- Responsibility: Now also watches `.sieve/ledger.jsonl` for status changes to trigger re-injection.

## 4. Success Criteria
- Cross-platform: Works in CLI and GUI without platform-specific code in the daemon.
- Zero-blocking: The detection loop never hangs waiting for user input.
- High Visibility: "Tentative" rules are immediately available to the next AI turn but marked as unverified.
