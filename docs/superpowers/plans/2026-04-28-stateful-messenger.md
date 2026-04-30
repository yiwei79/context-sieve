# Plan: Stateful Messenger Tracking

**Status:** Implemented. This is now a historical plan.

**Goal:** Update `Messenger` to track reflection requests and associate rules with the most recent request.

**Architecture:**
- `Messenger` will maintain an internal stack/list of `pendingRequestIds`.
- `requestReflection(id: string)` will push an ID to this stack.
- `handleLine(line: string)` will pop (or peek) the most recent ID and pass it to the callback along with the rule.

**Tech Stack:** TypeScript, Vitest

---

### Task 1: Update Tests to Reflect New Requirements (TDD)

**Files:**
- Modify: `src/sieve/messenger.test.ts`

- [x] **Step 1: Write failing tests for stateful tracking**
  - Update callback signature to `(rule: string, id: string) => void`.
  - Add test: `should associate SIEVE_RULE with the most recent reflection request ID`.
  - Add test: `should include the request ID in getPrompt() (optional but good for syncing)`.
  - Update existing tests to handle the new callback signature.

- [x] **Step 2: Run tests to verify they fail**

### Task 2: Implement Stateful Tracking in Messenger

**Files:**
- Modify: `src/sieve/messenger.ts`

- [x] **Step 1: Update `Messenger` class**
  - Add `private pendingRequestIds: string[] = []`.
  - Update constructor to accept `(rule: string, id: string) => void`.
  - Implement `requestReflection(id: string)`.
  - Update `handleLine(line: string)` to use the latest ID.
  - Update `getPrompt()` to optionally include the ID or just verify its behavior.

- [x] **Step 2: Run tests to verify they pass**

### Task 3: Final Verification

- [x] **Step 1: Run all tests in the workspace**
- [x] **Step 2: Verification of `getPrompt` consistency**
