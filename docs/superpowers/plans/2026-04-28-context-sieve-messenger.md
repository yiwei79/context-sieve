# Phase 3: The Messenger Implementation Plan

**Status:** Implemented with known timeout gap. This is now a historical plan.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement Loopback Prompting for intelligent rule extraction. The daemon will prompt the active agent to summarize its own breakthroughs, and then capture that summary back into the ledger.

**Architecture:** 
- `SieveEngine` transitions to a state machine (`IDLE` -> `FAILURE_DETECTED` -> `AWAITING_REFLECTION`).
- `Injector` supports an ephemeral "Reflection Prompt" section.
- `Messenger` coordinates the loop: requesting reflection on success, and parsing `SIEVE_RULE:` signals from logs.

**Tech Stack:** TypeScript, Node.js, Vitest.

---

### Task 1: SieveEngine State Machine
**Files:**
- Modify: `src/sieve/processor.ts`
- Test: `src/sieve/processor.test.ts`

- [x] **Step 1: Write failing test for state machine**
```typescript
import { it, expect, describe } from 'vitest';
import { SieveEngine } from './processor';

describe('SieveEngine State Machine', () => {
  it('should transition to AWAITING_REFLECTION after success', () => {
    const engine = new SieveEngine();
    expect(engine.getState()).toBe('IDLE');
    
    engine.ingest('Test failed.');
    expect(engine.getState()).toBe('FAILURE_DETECTED');
    
    const signal = engine.ingest('Test passed!');
    expect(signal).toBe('ARC_DETECTED');
    expect(engine.getState()).toBe('AWAITING_REFLECTION');
  });
});
```

- [x] **Step 2: Refactor SieveEngine**
```typescript
export type EngineState = 'IDLE' | 'FAILURE_DETECTED' | 'AWAITING_REFLECTION';

export class SieveEngine {
  private state: EngineState = 'IDLE';

  ingest(line: string): string | null {
    const lowerLine = line.toLowerCase();
    
    if (this.state === 'IDLE' && lowerLine.includes('failed')) {
      this.state = 'FAILURE_DETECTED';
      return null;
    }
    
    if (this.state === 'FAILURE_DETECTED' && lowerLine.includes('passed')) {
      this.state = 'AWAITING_REFLECTION';
      return 'ARC_DETECTED';
    }
    
    return null;
  }

  getState(): EngineState { return this.state; }
  reset() { this.state = 'IDLE'; }
}
```

- [x] **Step 3: Verify tests pass**
Run: `npx vitest src/sieve/processor.test.ts`

- [x] **Step 4: Commit**
```bash
git add src/sieve/processor.ts src/sieve/processor.test.ts
git commit -m "feat: upgrade SieveEngine to state machine for Phase 3"
```

---

### Task 2: Injector Ephemeral Blocks
**Files:**
- Modify: `src/sieve/injector.ts`
- Test: `src/sieve/injector.test.ts`

- [x] **Step 1: Write failing test for ephemeral prompt**
```typescript
import { it, expect, describe, beforeEach } from 'vitest';
import { Injector } from './injector';
import fs from 'fs';

describe('Injector Ephemeral Blocks', () => {
  const target = '.gemini_context_test';
  
  it('should inject and remove a reflection prompt', () => {
    Injector.setReflectionPrompt('Please reflect.', target);
    let content = fs.readFileSync(target, 'utf-8');
    expect(content).toContain('### 🧠 SIEVE REFLECTION REQUIRED');
    expect(content).toContain('Please reflect.');
    
    Injector.clearReflectionPrompt(target);
    content = fs.readFileSync(target, 'utf-8');
    expect(content).not.toContain('### 🧠 SIEVE REFLECTION REQUIRED');
  });
});
```

- [x] **Step 2: Update Injector implementation**
Add static methods for managing the reflection prompt block. It should preserve existing invariants.
```typescript
// Add to Injector class in src/sieve/injector.ts
private static reflectionPrompt: string | null = null;

static setReflectionPrompt(prompt: string, targetFile = '.gemini_context') {
    this.reflectionPrompt = prompt;
    this.sync(targetFile);
}

static clearReflectionPrompt(targetFile = '.gemini_context') {
    this.reflectionPrompt = null;
    this.sync(targetFile);
}

private static sync(targetFile: string) {
    // Read current invariants (Phase 2 logic)
    // Append reflectionPrompt block if exists
    // Write back to targetFile
}
```

- [x] **Step 3: Verify tests pass**
Run: `npx vitest src/sieve/injector.test.ts`

- [x] **Step 4: Commit**
```bash
git add src/sieve/injector.ts src/sieve/injector.test.ts
git commit -m "feat: support ephemeral reflection prompts in Injector"
```

---

### Task 3: The Messenger Class
**Files:**
- Create: `src/sieve/messenger.ts`
- Test: `src/sieve/messenger.test.ts`

- [x] **Step 1: Write failing test for Messenger**
```typescript
import { it, expect, describe, vi } from 'vitest';
import { Messenger } from './messenger';

describe('Messenger', () => {
  it('should parse SIEVE_RULE signals from logs', () => {
    const callback = vi.fn();
    const messenger = new Messenger(callback);
    
    messenger.handleLine('Some random log');
    expect(callback).not.toHaveBeenCalled();
    
    messenger.handleLine('SIEVE_RULE: Always check types.');
    expect(callback).toHaveBeenCalledWith('Always check types.');
  });
});
```

- [x] **Step 2: Implement Messenger**
```typescript
export class Messenger {
  constructor(private onRuleExtracted: (rule: string) => void) {}

  handleLine(line: string) {
    const match = line.match(/^SIEVE_RULE:\s*(.*)$/);
    if (match) {
      this.onRuleExtracted(match[1].trim());
    }
  }

  getPrompt(): string {
    return `### 🧠 SIEVE REFLECTION REQUIRED\nI noticed a breakthrough (Failure -> Success). Please summarize the key lesson as a project invariant.\n**Format:** \`SIEVE_RULE: <One sentence summarizing the fix/invariant>\``;
  }
}
```

- [x] **Step 3: Verify tests pass**
Run: `npx vitest src/sieve/messenger.test.ts`

- [x] **Step 4: Commit**
```bash
git add src/sieve/messenger.ts src/sieve/messenger.test.ts
git commit -m "feat: implement Messenger for Loopback Prompting"
```

---

### Task 4: Main Loop Integration
**Files:**
- Modify: `src/sieve/index.ts`

- [x] **Step 1: Integrate Messenger into daemon**
```typescript
// In index.ts
const messenger = new Messenger((rule) => {
    console.log(chalk.green(`✔ RULE EXTRACTED: ${rule}`));
    // Update the most recent pending entry in ledger
    // InjectFromLedger
    // Clear prompt
    engine.reset();
});

watcher.start((line) => {
  messenger.handleLine(line);
  const signal = engine.ingest(line);
  if (signal === 'ARC_DETECTED') {
      Injector.setReflectionPrompt(messenger.getPrompt());
  }
});
```

- [x] **Step 2: Final Verification**
1. Run daemon.
2. Simulate failure -> success in a watched log.
3. Verify `.gemini_context` shows the prompt.
4. Simulate agent outputting `SIEVE_RULE: Test rule`.
5. Verify prompt disappears and ledger is updated.

- [x] **Step 3: Commit**
```bash
git add src/sieve/index.ts
git commit -m "feat: integrate Messenger loopback into daemon"
```
