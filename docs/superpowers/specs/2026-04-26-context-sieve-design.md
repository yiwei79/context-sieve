# Design Specification: Context-Sieve (The Daemon Sentinel)

**Status:** Historical. This document describes the original Gemini-shaped product concept; current work should follow `STATE.md`, `ROADMAP.md`, and `TODO.md`.

**Date:** 2026-04-26
**Original Status:** Approved
**Topic:** Modular Context Sentinel for AI Agents

## 1. Problem Statement
AI agents suffer from **"Context Rot"** and **"Context Dilution."**
- **Context Rot:** `README.md` and documentation files often fall out of sync with the actual state of the codebase.
- **Context Dilution:** Relevant "architectural wisdom" (e.g., specific bug fixes, invariants) is buried in large codebases or long chat histories, making it hard for agents to find and respect.
- **Missing Intent:** Git diffs show *what* changed but not *why*. The "why" usually lives in the agent's thought process or the developer's terminal, which is lost after the session.

## 2. Proposed Solution: Context-Sieve
A project-agnostic, "plug-and-forget" background daemon that:
1.  **Captures** semantic nuance by watching agent logs (`.gemini/logs`) and file changes.
2.  **Sieves** the noise to extract "Invariants" (rules) and "Traps" (recent failures).
3.  **Stores** lessons in a **Hybrid Ledger** (Global Persona + Local Project Memory).
4.  **Injects** high-signal context into the start of every new AI agent session.

## 3. Architecture

### 3.1 Components
- **The Watcher:** A background process using `tail -f` on log files and file-system watchers (e.g., `chokidar`).
- **The Sieve Engine:** A processing layer that detects "Success-after-Failure" arcs. It identifies when a test failed, a code change occurred, and the test subsequently passed.
- **The Negotiator:** A brief CLI interaction that asks the user to confirm a discovered rule: *"I see you fixed a race condition in Auth. Save as a project invariant?"*
- **The Ledger:**
    - **Global:** `~/.sieve/global.json` (Developer style, TDD preferences, etc.)
    - **Local:** `.sieve/memory.jsonl` (Project-specific traps, architectural invariants).
- **The Injector:** A script that automatically manages a specialized context file (e.g., `.gemini_context` or `RULES.md`). It ensures this file is present and updated before an agent begins its turn, effectively "pinning" the most relevant lessons to the top of the agent's context window.

### 3.2 Key Logic: "Thought-Scraping"
Instead of parsing only code, the Sieve parses **Communication**. It looks for:
- **Correction Keywords:** "Actually", "Wait", "Root cause", "I forgot".
- **Arc Detection:** (State: Failed) -> (Action: Replace/Edit) -> (State: Passed).
- **Invariants:** Patterns where the agent tried something that violated a type or a known constraint.

## 4. User Experience (The "Plug-and-Forget" Flow)
1.  **Installation:** `npm install -g context-sieve && context-sieve init`
2.  **Background Operation:** The daemon starts. The user works as normal with their AI agent.
3.  **Breakthrough Detection:** The user solves a hard bug. The Sieve notices the "Success-after-Failure" arc in the logs.
4.  **Negotiation:** Sieve: *"I noticed the fix for the Auth race condition. Should I codify this?"* User: *"Yes."*
5.  **Injection:** The next time the user starts an agent, the agent says: *"I see we have a project invariant: always use `connectSafe` in Auth to prevent race conditions. I will follow this."*

## 5. Success Criteria
- **Zero Configuration:** Works in any repo with standard logging.
- **High Signal:** Injected context is < 500 tokens but contains the most critical project "wisdom."
- **Persistence:** Lessons survive across agent sessions and developer handoffs.

## 6. Security & Privacy
- **Local First:** All processing and storage happen on the user's machine.
- **Sensitive Data Filtering:** The Sieve excludes patterns matching `.env` or common secret formats from its "wisdom" extraction.
