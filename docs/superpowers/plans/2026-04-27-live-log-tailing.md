# Context-Sieve Phase 1: Live Log Tailing Implementation Plan

**Status:** Historical. Phase 4 replaced hardcoded Gemini paths with provider-neutral log source adapters, and the shell `tail -f` implementation was superseded by the portable Node-native watcher on 2026-05-01.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform Context-Sieve into a live daemon that ingests real-time log data from `.gemini/logs/` using native `tail -f`.

**Architecture:** A dedicated `Watcher` class that spawns a native tail process, buffers the stream into lines, and notifies the `SieveEngine`.

**Tech Stack:** TypeScript, Node.js `child_process`, `fs`.

---

### Task 1: Implement the Watcher Class

**Files:**
- Create: `src/sieve/watcher.ts`
- Test: `src/sieve/watcher.test.ts`

- [ ] **Step 1: Write test for Watcher**
```typescript
import { describe, it, expect, vi } from 'vitest';
import { Watcher } from './watcher';
import fs from 'fs';
import path from 'path';

describe('Watcher', () => {
  const logDir = './test_logs';
  if (!fs.existsSync(logDir)) fs.mkdirSync(logDir);
  const logFile = path.join(logDir, 'test.log');

  it('should detect new lines appended to a file', async () => {
    const watcher = new Watcher(logDir);
    const onLine = vi.fn();
    
    watcher.start(onLine);
    
    // Simulate log write
    fs.appendFileSync(logFile, 'Test log line\n');
    
    // Wait for stream to process
    await new Promise(resolve => setTimeout(resolve, 500));
    
    expect(onLine).toHaveBeenCalledWith(expect.stringContaining('Test log line'));
    watcher.stop();
  });
});
```

- [ ] **Step 2: Implement Watcher**
```typescript
import { spawn, ChildProcess } from 'child_process';
import fs from 'fs';
import path from 'path';

export class Watcher {
  private process: ChildProcess | null = null;

  constructor(private logDir: string) {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  start(onLine: (line: string) => void) {
    // Tail -f on all .log files in the dir
    this.process = spawn('tail', ['-f', path.join(this.logDir, '*.log')]);

    this.process.stdout?.on('data', (data) => {
      const lines = data.toString().split('\n');
      lines.forEach(line => {
        if (line.trim()) onLine(line);
      });
    });

    this.process.on('error', (err) => {
      console.error('Watcher failed:', err);
    });
  }

  stop() {
    if (this.process) {
      this.process.kill();
      this.process = null;
    }
  }
}
```

- [ ] **Step 3: Run test and verify**
Run: `npm test src/sieve/watcher.test.ts`

- [ ] **Step 4: Commit**
```bash
git add src/sieve/watcher.ts
git commit -m "feat(sieve): implement Watcher class for live log tailing"
```

---

### Task 2: Refactor Main Loop for Real-time Ingestion

**Files:**
- Modify: `src/sieve/index.ts`

- [ ] **Step 1: Replace mock stream with Watcher integration**
```typescript
import { SieveEngine } from './processor';
import { Injector } from './injector';
import { Watcher } from './watcher';
import chalk from 'chalk';
import path from 'path';

console.log(chalk.blue('Context-Sieve Daemon Started...'));

const engine = new SieveEngine();
const logDir = path.resolve(process.cwd(), '.gemini/logs');
const watcher = new Watcher(logDir);

console.log(chalk.gray(`Watching logs in: ${logDir}`));

watcher.start((line) => {
  console.log(chalk.gray(`[LOG]: ${line}`));
  const signal = engine.ingest(line);
  if (signal === 'ARC_DETECTED') {
    console.log(chalk.green('✔ SUCCESS-AFTER-FAILURE ARC DETECTED!'));
    // For now, we use a generic rule. Real extraction follows in Phase 2.
    const rule = 'Verified breakthrough detected in logs.';
    Injector.inject([rule], '.gemini_context');
    console.log(chalk.yellow(`✔ Injected new rule into .gemini_context`));
  }
});

// Ensure cleanup on exit
process.on('SIGINT', () => {
  watcher.stop();
  process.exit();
});
```

- [ ] **Step 2: Verify refactor**
Run: `npm run build`

- [ ] **Step 3: Commit**
```bash
git add src/sieve/index.ts
git commit -m "feat(sieve): integrate Watcher into main loop"
```

---

### Task 3: Manual Integration Test (The "Aha!" Moment)

- [ ] **Step 1: Start the daemon**
Run: `node dist/sieve/index.js` (Keep running in background)

- [ ] **Step 2: Simulate failures and success**
In another terminal:
```bash
mkdir -p .gemini/logs
echo "ERROR: Test failed" >> .gemini/logs/agent.log
sleep 1
echo "SUCCESS: Test passed" >> .gemini/logs/agent.log
```

- [ ] **Step 3: Verify context injection**
Verify the daemon terminal prints the "ARC DETECTED" message and `.gemini_context` is updated.

- [ ] **Step 4: Push to main**
```bash
git push origin main
```
