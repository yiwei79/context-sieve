# Design Specification: Context-Sieve Repository Setup

**Date:** 2026-04-26
**Status:** Historical. The repository setup exists; current docs intentionally move the product away from Gemini-specific defaults.
**Topic:** Professionalize the context-sieve repository for open source.

## 1. Goal
Ensure the `context-sieve` repository has the necessary documentation, configuration, and licensing to be adopted by developers and AI agents safely and easily.

## 2. Components
### 2.1 The README.md (Hybrid Approach)
The README must serve both human developers (how to install) and the product vision (why to use it).
- **Header:** Project name, badges (CI, License).
- **The "Why":** A short section explaining the problem of "Context Rot" when using AI agents.
- **The "How":** A text-based diagram showing Capture -> Sieve -> Hydrate.
- **Quick Start:** Installation (`npm install -g context-sieve`), execution (`context-sieve`), and the expected result (the `.gemini_context` file).

### 2.2 Supporting Open Source Files
- **LICENSE:** MIT License, granting permissive use.
- **.gitignore:** Exclude `.sieve/` (local ledger), `node_modules/`, `dist/`, and standard OS files (`.DS_Store`).

### 2.3 Package.json Cleanup
Ensure the metadata matches the new public repository.
- Update `name`, `description`, `repository` URL, `author`, and `keywords`.

## 3. Success Criteria
- The repository root contains a clear `README.md`.
- `package.json` correctly links to `github.com/yiwei79/context-sieve`.
- An MIT License is present.
