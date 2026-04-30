# SieveEngine Robustness Fix: Global Failure Transition

**Status:** Implemented. This is now a historical plan.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor `SieveEngine.ingest` to ensure any "failure" signal transitions the engine to `FAILURE_DETECTED`, regardless of its current state (IDLE or AWAITING_REFLECTION).

**Architecture:** Update the state machine logic in `processor.ts` to prioritize failure detection before other state-specific transitions.

**Tech Stack:** TypeScript, Vitest

---

### Task 1: Add Reproducing Test Case

**Files:**
- Modify: `src/sieve/processor.test.ts`

- [x] **Step 1: Write the failing test**

```typescript
  it('should transition to FAILURE_DETECTED if a failure occurs while AWAITING_REFLECTION', () => {
    engine.ingest('Test failed');
    engine.ingest('Test passed');
    expect(engine.getState()).toBe('AWAITING_REFLECTION');

    engine.ingest('Another test failed');
    expect(engine.getState()).toBe('FAILURE_DETECTED');
  });
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest src/sieve/processor.test.ts`
Expected: FAIL (stays in AWAITING_REFLECTION)

- [x] **Step 3: Commit reproducing test**

```bash
git add src/sieve/processor.test.ts
git commit -m "test: add reproduction for sticky AWAITING_REFLECTION state"
```

### Task 2: Implement Global Failure Transition

**Files:**
- Modify: `src/sieve/processor.ts`

- [x] **Step 1: Refactor `ingest` to handle failure globally**

```typescript
  ingest(line: string): string | null {
    const lowerLine = line.toLowerCase();
    
    if (lowerLine.includes('failed')) {
      this.state = 'FAILURE_DETECTED';
      return null;
    }
    
    if (this.state === 'FAILURE_DETECTED' && lowerLine.includes('passed')) {
      this.state = 'AWAITING_REFLECTION';
      return 'ARC_DETECTED';
    }
    
    return null;
  }
```

- [x] **Step 2: Run tests to verify it passes**

Run: `npx vitest src/sieve/processor.test.ts`
Expected: PASS

- [x] **Step 3: Commit fix**

```bash
git add src/sieve/processor.ts
git commit -m "fix: ensure failure signal always transitions to FAILURE_DETECTED"
```

### Task 3: Final Verification

- [x] **Step 1: Run all tests in the workspace**

Run: `npm test`
Expected: ALL PASS

- [x] **Step 2: Commit any remaining changes**

```bash
git status
# If clean, proceed. If not, add and commit.
```
