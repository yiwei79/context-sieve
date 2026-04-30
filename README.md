# Context-Sieve 🧠

[![Sieve CI](https://github.com/yiwei79/context-sieve/actions/workflows/sieve-ci.yml/badge.svg)](https://github.com/yiwei79/context-sieve/actions/workflows/sieve-ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

> A background sentinel that captures "Aha!" moments from your AI agent sessions and turns them into permanent architectural rules.

## The Problem: Context Rot & Dilution
When building with AI agents, they often repeat the same mistakes. You might fix a race condition in `auth.ts`, but the next agent that touches the file won't know the history. Documenting everything in a `README` leads to "Context Rot," and expecting the agent to read the whole repo leads to "Context Dilution."

## The Solution: Semantic "Thought-Scraping"
**Context-Sieve** is a "plug-and-forget" background daemon.
1. **Capture:** It watches configured agent logs and source files.
2. **Sieve:** It detects "Success-after-Failure" arcs (e.g., an agent fails a test, realizes the bug, and fixes it).
3. **Hydrate:** It extracts the "Lesson" and auto-injects it into a high-signal context target such as `AGENTS.md`, `.sieve/context.md`, or a legacy `.gemini_context` file.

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
- **The Adapters:** Agent log and context targets should be provider-neutral. Gemini support is a legacy adapter, not the product identity.
- **The Ledger:** Uses a Hybrid model. Project-specific traps stay in `.sieve/memory.jsonl`, while your personal developer persona stays in `~/.sieve/global.json`.

## License
MIT
