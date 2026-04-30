# Context-Sieve Repository Setup Implementation Plan

**Status:** Historical. The repository has product docs and package metadata; future setup work should follow `STATE.md`, `ROADMAP.md`, and `TODO.md` instead of this original Gemini-shaped setup plan.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Provide professional, hybrid "Product + Developer" documentation, configuration, and licensing for the public repo.

**Architecture:** Root-level documentation (`README.md`, `LICENSE`, `.gitignore`) and metadata mapping (`package.json`).

**Tech Stack:** Markdown, Git, NPM.

---

### Task 1: Initialize README.md

**Files:**
- Create: `context-sieve-repo/README.md`

- [ ] **Step 1: Write README.md**
```markdown
# Context-Sieve 🧠

[![Sieve CI](https://github.com/yiwei79/context-sieve/actions/workflows/sieve-ci.yml/badge.svg)](https://github.com/yiwei79/context-sieve/actions/workflows/sieve-ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

> A background sentinel that captures "Aha!" moments from your AI agent sessions and turns them into permanent architectural rules.

## The Problem: Context Rot & Dilution
When building with AI agents, they often repeat the same mistakes. You might fix a race condition in `auth.ts`, but the next agent that touches the file won't know the history. Documenting everything in a `README` leads to "Context Rot," and expecting the agent to read the whole repo leads to "Context Dilution."

## The Solution: Semantic "Thought-Scraping"
**Context-Sieve** is a "plug-and-forget" background daemon.
1. **Capture:** It watches your `.gemini/logs/` and source files.
2. **Sieve:** It detects "Success-after-Failure" arcs (e.g., an agent fails a test, realizes the bug, and fixes it).
3. **Hydrate:** It extracts the "Lesson" and auto-injects it into a high-signal `.gemini_context` file.

The next agent that wakes up instantly reads:
> *Rule #1: Always use `connectSafe()` in Auth to prevent V03 race conditions.*

## Quick Start

### Installation
```bash
npm install -g context-sieve
```

### Usage
Run the daemon in the background of your project:
```bash
context-sieve
```

*Note: The project is currently in the Incubator Phase (v0.1.0). The CLI and daemon logic are actively being hardened.*

## Architecture
- **The Engine:** Stream-processes logs to find semantic breakthroughs.
- **The Ledger:** Uses a Hybrid model. Project-specific traps stay in `.sieve/memory.jsonl`, while your personal developer persona stays in `~/.sieve/global.json`.

## License
MIT
```

- [ ] **Step 2: Commit**
```bash
cd context-sieve-repo
git add README.md
git commit -m "docs: add hybrid product and developer README"
```

---

### Task 2: Package.json Cleanup & Licensing

**Files:**
- Modify: `context-sieve-repo/package.json`
- Create: `context-sieve-repo/LICENSE`

- [ ] **Step 1: Update package.json metadata**
Open `context-sieve-repo/package.json` and update the top-level metadata:
```json
  "name": "context-sieve",
  "version": "0.1.0",
  "description": "A daemon sentinel that captures AI agent breakthroughs and prevents context rot.",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/yiwei79/context-sieve.git"
  },
  "author": "Yiwei Ye",
  "license": "MIT",
  "keywords": [
    "ai",
    "agent",
    "context",
    "gemini",
    "daemon"
  ],
```
*(Leave scripts and dependencies as they are).*

- [ ] **Step 2: Create MIT License**
Create `context-sieve-repo/LICENSE` with:
```text
MIT License

Copyright (c) 2026 Yiwei Ye

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

- [ ] **Step 3: Commit**
```bash
cd context-sieve-repo
git add package.json LICENSE
git commit -m "chore: update package metadata and add MIT license"
```

---

### Task 3: Push to Public Repo

- [ ] **Step 1: Push changes to main**
```bash
cd context-sieve-repo
git push origin main
```
