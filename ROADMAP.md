# Context-Sieve Roadmap 🗺️

This document outlines the evolutionary phases of the **Context-Sieve** project.

## ✅ Phase 1: Live Log Tailing (Current State)
**Goal:** Transition from mock simulation to a functional background daemon.
- [x] Implement `Watcher` class using native `tail -f`.
- [x] Integrate real-time log ingestion into the main loop.
- [x] Automated CI/CD verification via GitHub Actions.
- [x] Support for multi-file log watching in `.gemini/logs/`.

## 🛠️ Phase 2: The Negotiator (Next)
**Goal:** Add human-in-the-loop validation for discovered rules.
- [ ] Implement interactive CLI prompts (e.g., using `inquirer`).
- [ ] Allow users to edit the "lesson" before it is codified.
- [ ] Support "Ignore" patterns to prevent noise.
- [ ] Command-line flags to run in "Auto-mode" (no prompts) or "Strict-mode" (always prompt).

## 🚀 Phase 3: Distribution & Hardening
**Goal:** Make Context-Sieve ready for the global developer community.
- [ ] Add `npm publish` workflow to GitHub Actions.
- [ ] Support for standalone binary releases (macOS/Linux/Windows).
- [ ] Improved log parsing (Regex-based) for different agent frameworks.
- [ ] Refined `.gemini_context` formatting for optimal token usage.

## 🧠 Phase 4: The Shared Memory (Future)
**Goal:** Cross-project context and organizational sync.
- [ ] Sync local memory with `~/.sieve/global.json` persona.
- [ ] Organization-level "Sieve Hub" (Shared architectural invariants across projects).
- [ ] Visual dashboard for project "Context Health."
