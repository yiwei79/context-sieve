# Phase 2: The Negotiator Implementation Plan

**Status:** Partially implemented. Ledger storage, tiered injection, and basic daemon integration exist, but the CLI Negotiator, edit/review flow, and ledger external-change watcher are deferred until after Phase 4 adapter/config hardening.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a Reactive Ledger system for human-in-the-loop validation of discovered rules, supporting both CLI and GUI (Harness-level) reviews.

**Architecture:** A JSONL ledger serves as the source of truth. The daemon writes "pending" rules to the ledger. The Injector displays rules in "Proposed" vs "Verified" sections. A CLI review tool (or external GUI) updates rule statuses in the ledger, triggering re-injection.

**Tech Stack:** TypeScript, Node.js (fs, path), Inquirer (for CLI), Vitest (for tests), uuid (for entry tracking).

---

### Task 1: The Ledger Class (State Management)
**Files:**
- Create: `src/sieve/ledger.ts`
- Test: `src/sieve/ledger.test.ts`

- [ ] **Step 1: Write failing test for Ledger functionality**
```typescript
import { it, expect, describe, beforeEach } from 'vitest';
import { Ledger } from './ledger';
import fs from 'fs';
import path from 'path';

describe('Ledger', () => {
  const testLedgerPath = path.resolve(process.cwd(), '.sieve/test_ledger.jsonl');

  beforeEach(() => {
    if (fs.existsSync(testLedgerPath)) fs.unlinkSync(testLedgerPath);
  });

  it('should manage pending and approved rules', () => {
    const ledger = new Ledger(testLedgerPath);
    const entry = ledger.add('Avoid any in Auth', ['fail line', 'pass line']);
    expect(entry.status).toBe('pending');
    
    ledger.updateStatus(entry.id, 'approved');
    const all = ledger.getAll();
    expect(all.find(e => e.id === entry.id)?.status).toBe('approved');
  });
});
```

- [ ] **Step 2: Install dependencies**
Run: `npm install uuid && npm install --save-dev @types/uuid`

- [ ] **Step 3: Implement Ledger class**
```typescript
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface LedgerEntry {
  id: string;
  rule: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  metadata: { source_arc: string[]; };
}

export class Ledger {
  constructor(private filePath: string) {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }

  add(rule: string, sourceArc: string[]): LedgerEntry {
    const entry: LedgerEntry = {
      id: uuidv4(),
      rule,
      status: 'pending',
      created_at: new Date().toISOString(),
      metadata: { source_arc: sourceArc }
    };
    fs.appendFileSync(this.filePath, JSON.stringify(entry) + '\n');
    return entry;
  }

  updateStatus(id: string, status: LedgerEntry['status']) {
    const entries = this.getAll().map(e => e.id === id ? { ...e, status } : e);
    fs.writeFileSync(this.filePath, entries.map(e => JSON.stringify(e)).join('\n') + '\n');
  }

  getAll(): LedgerEntry[] {
    if (!fs.existsSync(this.filePath)) return [];
    return fs.readFileSync(this.filePath, 'utf-8')
      .split('\n')
      .filter(line => line.trim())
      .map(line => JSON.parse(line));
  }
}
```

- [ ] **Step 4: Verify tests pass**
Run: `npx vitest src/sieve/ledger.test.ts`

- [ ] **Step 5: Commit**
```bash
git add src/sieve/ledger.ts src/sieve/ledger.test.ts
git commit -m "feat: implement stateful Ledger for rule tracking"
```

---

### Task 2: Tiered Injection
**Files:**
- Modify: `src/sieve/injector.ts`
- Test: `src/sieve/injector.test.ts` (Update existing or create)

- [ ] **Step 1: Write test for dual-section injection**
```typescript
import { it, expect, describe, beforeEach } from 'vitest';
import { Injector } from './injector';
import { LedgerEntry } from './ledger';
import fs from 'fs';
import path from 'path';

describe('Injector', () => {
  const target = '.gemini_context_test';
  
  beforeEach(() => {
    if (fs.existsSync(target)) fs.unlinkSync(target);
  });

  it('should separate Verified vs Proposed rules', () => {
    const entries: LedgerEntry[] = [
      { id: '1', rule: 'Verified Rule', status: 'approved', created_at: '', metadata: { source_arc: [] } },
      { id: '2', rule: 'Proposed Rule', status: 'pending', created_at: '', metadata: { source_arc: [] } }
    ];
    Injector.injectFromLedger(entries, target);
    const content = fs.readFileSync(target, 'utf-8');
    expect(content).toContain('🛡️ Verified Invariants');
    expect(content).toContain('🧪 Proposed Lessons');
    expect(content).toContain('- Verified Rule');
    expect(content).toContain('- Proposed Rule');
  });
});
```

- [ ] **Step 2: Update Injector implementation**
```typescript
import fs from 'fs';
import path from 'path';
import { LedgerEntry } from './ledger';

export class Injector {
  static injectFromLedger(entries: LedgerEntry[], targetFile = '.gemini_context') {
    const approved = entries.filter(e => e.status === 'approved').map(e => `- ${e.rule}`).join('\n');
    const pending = entries.filter(e => e.status === 'pending').map(e => `- ${e.rule}`).join('\n');

    let content = '## 🧠 CONTEXT-SIEVE: PROJECT MEMORY\n\n';
    
    if (approved) {
      content += '### 🛡️ Verified Invariants\n' + approved + '\n\n';
    }
    
    if (pending) {
      content += '### 🧪 Proposed Lessons\n' + pending + '\n\n';
      content += '> *Note: These are experimental insights. Verify them if used.*\n';
    }

    const targetPath = path.resolve(process.cwd(), targetFile);
    fs.writeFileSync(targetPath, content);
  }
}
```

- [ ] **Step 3: Verify tests pass**
Run: `npx vitest src/sieve/injector.test.ts`

- [ ] **Step 4: Commit**
```bash
git add src/sieve/injector.ts src/sieve/injector.test.ts
git commit -m "feat: support tiered injection for verified vs proposed rules"
```

---

### Task 3: Daemon & Ledger Integration
**Files:**
- Modify: `src/sieve/index.ts`
- Modify: `src/sieve/watcher.ts` (To watch ledger updates)

- [ ] **Step 1: Update main loop to use Ledger**
Modify `src/sieve/index.ts` to instantiate `Ledger` and use it in the watcher callback.
```typescript
// ... imports
import { Ledger } from './ledger';

const ledger = new Ledger(path.resolve(process.cwd(), '.sieve/ledger.jsonl'));

watcher.start((line) => {
  const signal = engine.ingest(line);
  if (signal === 'ARC_DETECTED') {
      const rule = 'Potential breakthrough detected in logs.';
      ledger.add(rule, [line]); // Simple rule for now
      Injector.injectFromLedger(ledger.getAll());
  }
});
```

- [ ] **Step 2: Watch Ledger for external changes (Harness support)**
Add a secondary file watcher for the ledger in `index.ts`.
```typescript
// In index.ts
import chokidar from 'chokidar';

const ledgerPath = path.resolve(process.cwd(), '.sieve/ledger.jsonl');
chokidar.watch(ledgerPath).on('change', () => {
    console.log(chalk.gray('Ledger update detected. Syncing context...'));
    Injector.injectFromLedger(ledger.getAll());
});
```

- [ ] **Step 3: Verify manual injection works**
1. Run `npm start`.
2. Manually edit `.sieve/ledger.jsonl` to change a status to `approved`.
3. Verify `.gemini_context` updates its headers.

- [ ] **Step 4: Commit**
```bash
git add src/sieve/index.ts
git commit -m "feat: integrate ledger into daemon loop and watch for external updates"
```

---

### Task 4: CLI Negotiator Tool
**Files:**
- Create: `src/sieve/negotiator.ts`
- Modify: `package.json` (Add script)

- [ ] **Step 1: Implement basic CLI review command**
```typescript
import inquirer from 'inquirer';
import { Ledger } from './ledger';
import path from 'path';

export async function reviewSession() {
  const ledger = new Ledger(path.resolve(process.cwd(), '.sieve/ledger.jsonl'));
  const pending = ledger.getAll().filter(e => e.status === 'pending');

  if (pending.length === 0) {
    console.log('No pending rules to review.');
    return;
  }

  for (const entry of pending) {
    const { action } = await inquirer.prompt([{
      type: 'list',
      name: 'action',
      message: `Review rule: "${entry.rule}"`,
      choices: ['Approve', 'Reject', 'Skip', 'Edit']
    }]);

    if (action === 'Approve') ledger.updateStatus(entry.id, 'approved');
    if (action === 'Reject') ledger.updateStatus(entry.id, 'rejected');
  }
}
```

- [ ] **Step 2: Hook Negotiator into bin**
Expose `context-sieve review` in `package.json` or a sub-command handler.

- [ ] **Step 3: Final Verification**
Run `npm run start` and `npm run review` in parallel to verify the full loop.

- [ ] **Step 4: Commit**
```bash
git add src/sieve/negotiator.ts package.json
git commit -m "feat: add CLI Negotiator for rule review"
```
