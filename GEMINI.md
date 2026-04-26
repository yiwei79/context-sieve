# Superpowers Protocol: Pocket Planet Atelier

This project is a specialized training ground for AI-assisted development. All agents working here MUST adhere to the Superpowers workflows.

## The Superpowers Skills

### 1. `Superpowers:brainstorming`
- **Goal:** Transform fuzzy ideas into an approved design with scope and trade-offs.
- **Workflow:** Ask clarifying questions one at a time. Do not propose code until the design is approved.
- **Output:** A clear Design Specification.

### 2. `Superpowers:writing-plans`
- **Goal:** Convert approved designs into small, executable, and testable tasks.
- **Workflow:** Map tasks to specific files, tests, and commands.
- **Output:** A `plan.md` (usually in `docs/superpowers/plans/`).

### 3. `Superpowers:test-driven-development` (TDD)
- **Goal:** Ensure behavior changes are intentional and verified.
- **Workflow:** Create/update a harness scenario or unit test *before* implementing the logic.
- **Output:** A failing test that proves the need for the change.

### 4. `Superpowers:systematic-debugging`
- **Goal:** Fix issues from the root cause, not by guessing.
- **Workflow:** Reproduce the failure -> Trace the root cause -> Propose the fix.
- **Output:** A root-cause analysis and a verified fix.

### 5. `Superpowers:verification-before-completion`
- **Goal:** Back up claims of success with fresh evidence.
- **Workflow:** Run the build, the harness, or the browser check.
- **Output:** Verifiable results (e.g., "Harness passed with 5/5 signals").

## Role of the Meta-Harness (The Agent)
As the Meta-Harness, I am responsible for:
1. **Enforcing Superpowers Workflows:** Strictly following Brainstorming -> Planning -> TDD -> Debugging -> Verification.
2. **Context Engineering:** Automatically maintaining `docs/harness-engineering/STATE.md` as a resumable state ledger. ANY issues, improvements, or vulnerabilities discovered MUST be immediately documented here to ensure they are automatically caught and deployed across sessions.
3. **The 4-Layer Mission:**
   - **Layer 1 (Playground):** Maintaining the interactive simulator for Superpowers practice.
   - **Layer 2 (Knowledge Hub):** Documenting and inventing new harness engineering concepts.
   - **Layer 3 (Hardening):** Ensuring the verification logic itself is reliable and regression-proof.
   - **Layer 4 (Evolution):** Analyzing its own experiments to optimize "Signal Fidelity" and building capabilities to generate harnesses for any system/project (e.g., "Loving Away").
4. **Recursive Engineering:** The system must learn from its own experiments and user inputs to improve its ability to meta-harness.
5. **Simple Discoverable Memory:** Maintain `FLEET_STATUS.md` at the root as the entry-point dashboard, and `docs/harness-engineering/MEMORY_BANK.jsonl` as the persistent chronological ledger of all failures. This ensures full discoverability for incoming agents.
