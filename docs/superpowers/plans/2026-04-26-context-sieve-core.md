# Context-Sieve (The Daemon Sentinel) Implementation Plan

**Status:** Historical. Core engine, ledger, injector, and daemon entry point now exist under `src/sieve/`; paths in this original plan still reference the old `superpowers-lab` location and should not guide new work.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a modular context sentinel that captures "Thought-Scraping" lessons from agent logs and injects them as high-signal rules into future sessions.

**Architecture:** A background daemon watching `.gemini/logs/` and `STATE.md` to detect "Success-after-Failure" arcs. It uses a Hybrid Ledger (Global/Local) and auto-hydrates `.gemini_context`.

**Tech Stack:** TypeScript, Node.js, `chokidar` (watching), `tail` (tailing), `vitest` (testing).

---

### Task 1: Initialize Project and Setup Testing

**Files:**
- Create: `superpowers-lab/package.json`
- Create: `superpowers-lab/tsconfig.json`
- Create: `superpowers-lab/vitest.config.ts`

- [ ] **Step 1: Create package.json with dependencies**
```json
{
  "name": "context-sieve",
  "version": "0.1.0",
  "scripts": {
    "test": "vitest run",
    "dev": "ts-node src/sieve/index.ts"
  },
  "dependencies": {
    "chokidar": "^3.6.0",
    "commander": "^12.0.0",
    "chalk": "^4.1.2"
  },
  "devDependencies": {
    "vitest": "^1.5.0",
    "ts-node": "^10.9.2",
    "typescript": "^5.4.5",
    "@types/node": "^20.12.7"
  }
}
```

- [ ] **Step 2: Initialize TypeScript config**
```json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "CommonJS",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "outDir": "./dist"
  },
  "include": ["src/**/*"]
}
```

- [ ] **Step 3: Verify setup**
Run: `npm install && npm test`
Expected: FAIL (no tests found)

- [ ] **Step 4: Commit**
```bash
git add superpowers-lab/package.json superpowers-lab/tsconfig.json
git commit -m "chore(sieve): initialize project and dependencies"
```

---

### Task 2: Implement the Hybrid Ledger (Storage)

**Files:**
- Create: `superpowers-lab/src/sieve/ledger.ts`
- Test: `superpowers-lab/src/sieve/ledger.test.ts`

- [ ] **Step 1: Write failing test for Ledger**
```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { Ledger } from './ledger';
import fs from 'fs';
import path from 'path';

describe('Ledger', () => {
  const localPath = './.sieve/memory.jsonl';
  
  it('should save a project-specific rule', () => {
    const ledger = new Ledger(localPath);
    ledger.saveLocal({ id: 'rule-1', content: 'Always use connectSafe', type: 'invariant' });
    const content = fs.readFileSync(localPath, 'utf-8');
    expect(content).toContain('Always use connectSafe');
  });
});
```

- [ ] **Step 2: Implement Ledger class**
```typescript
import fs from 'fs';
import path from 'path';

export class Ledger {
  constructor(private localPath: string) {
    const dir = path.dirname(localPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }

  saveLocal(rule: any) {
    fs.appendFileSync(this.localPath, JSON.stringify(rule) + '\n');
  }
}
```

- [ ] **Step 3: Run test and verify pass**
Run: `npx vitest run src/sieve/ledger.test.ts`

- [ ] **Step 4: Commit**
```bash
git add superpowers-lab/src/sieve/ledger.ts
git commit -m "feat(sieve): implement basic local ledger storage"
```

---

### Task 3: The Sieve Engine - Arc Detection

**Files:**
- Create: `superpowers-lab/src/sieve/processor.ts`
- Test: `superpowers-lab/src/sieve/processor.test.ts`

- [ ] **Step 1: Write test for "Success-after-Failure" arc**
```typescript
import { describe, it, expect } from 'vitest';
import { SieveEngine } from './processor';

describe('SieveEngine', () => {
  it('should detect an arc when a failure is followed by a pass', () => {
    const engine = new SieveEngine();
    engine.ingest('Test failed: Auth race condition');
    engine.ingest('File modified: auth.ts');
    const signal = engine.ingest('Test passed');
    expect(signal).toBe('ARC_DETECTED');
  });
});
```

- [ ] **Step 2: Implement SieveEngine**
```typescript
export class SieveEngine {
  private history: string[] = [];
  private hasFailure = false;

  ingest(line: string): string | null {
    this.history.push(line);
    if (line.toLowerCase().includes('failed')) this.hasFailure = true;
    if (this.hasFailure && line.toLowerCase().includes('passed')) {
      this.hasFailure = false;
      return 'ARC_DETECTED';
    }
    return null;
  }
}
```

- [ ] **Step 3: Run test and verify pass**
Run: `npx vitest run src/sieve/processor.test.ts`

- [ ] **Step 4: Commit**
```bash
git add superpowers-lab/src/sieve/processor.ts
git commit -m "feat(sieve): implement basic arc detection logic"
```

---

### Task 4: The Injector - Prompt Hydration

**Files:**
- Create: `superpowers-lab/src/sieve/injector.ts`
- Modify: `superpowers-lab/src/sieve/index.ts`

- [ ] **Step 1: Implement Injector**
```typescript
import fs from 'fs';

export class Injector {
  static inject(rules: string[], targetFile = '.gemini_context') {
    const header = '### CONTEXT-SIEVE: ACTIVE PROJECT INVARIANTS\n';
    const content = header + rules.map(r => `- ${r}`).join('\n');
    fs.writeFileSync(targetFile, content);
  }
}
```

- [ ] **Step 2: Wire up index.ts entry point**
```typescript
import { SieveEngine } from './processor';
import { Injector } from './injector';

console.log('Context-Sieve Daemon Started...');
// Basic loop for now
const engine = new SieveEngine();
const result = engine.ingest('Test failed');
if (engine.ingest('Test passed') === 'ARC_DETECTED') {
  Injector.inject(['New Rule: Verified fix for recent failure']);
}
```

- [ ] **Step 3: Commit**
```bash
git add superpowers-lab/src/sieve/injector.ts superpowers-lab/src/sieve/index.ts
git commit -m "feat(sieve): add injector and main entry point"
```
