# Context-Sieve: Resumable State Ledger

This file tracks the current state of the **Context-Sieve** product development. **Any agent initializing this workspace MUST read this file to resume context.**

## 🏁 Current Status
- **Phase:** Phase 4: Distribution & Hardening (Planning).
- **Environment:** Dedicated Repository (`yiwei79/context-sieve`).
- **Build Status:** GREEN (Verified by local tests and path-filtered GitHub Actions).
- **Repo Hygiene:** `node_modules/` removed from git tracking in the nested repo index; local install remains on disk and `.gitignore` already excludes it.

## ✅ Completed Milestones
1. **Phase 1: Live Log Tailing:** 
   - Implemented `Watcher` using native `tail -f`.
   - Main loop ingests real-time data from legacy `.gemini/logs/`.
   - Auto-injection of rules into legacy `.gemini_context` verified.
2. **Phase 2: The Negotiator:**
   - Implemented stateful `Ledger` (JSONL) for rule tracking.
   - Added tiered injection (Verified Invariants vs Proposed Lessons).
   - Created CLI Negotiator (`context-sieve review`) with `inquirer`.
3. **Phase 3: The Messenger:**
   - Implemented Loopback Prompting for intelligent rule extraction.
   - Refactored `SieveEngine` into a robust state machine.
   - Added `Messenger` for stateful reflection tracking and `SIEVE_RULE:` extraction.
   - Support for ephemeral context blocks in `Injector`.
4. **Productization:**
   - NPM-ready structure with `bin` mapping.
   - GitHub Actions CI pipeline established.

## 🛠️ Active Brainstorming: Phase 4 (Distribution & Hardening)
- Refined log parsing (Regex-based) for different agent frameworks.
- Codex/OpenCode/generic agent-log adapters so Gemini is a legacy adapter, not the product identity.
- Support for standalone binary releases (macOS/Linux/Windows).
- Configurable context targets such as `AGENTS.md`, `.sieve/context.md`, and legacy `.gemini_context`.
- Performance optimization for large ledgers.

## 📓 Technical Context for Next Agent
- **Branch:** `feat/sieve-messenger` (Latest).
- **Worktree:** `.worktrees/messenger/`
- **Primary Source:** `src/sieve/index.ts`, `src/sieve/messenger.ts`, `src/sieve/processor.ts`.
- **Key Loop:** Detection (Engine) -> Prompt (Injector) -> Signal (Messenger) -> Update (Ledger).
