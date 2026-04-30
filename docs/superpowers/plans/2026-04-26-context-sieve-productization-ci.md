# Context-Sieve Productization & CI/CD Implementation Plan

**Status:** Partially historical. Build pipeline and bin mapping exist; checked-in CI/release automation remains part of Phase 4 because no `.github/workflows/*.yml` is present in this checkout.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transition Context-Sieve from a lab experiment to a portable, NPM-ready product with automated CI/CD verification.

**Architecture:** Implement path-filtered GitHub Actions and refactor the core engine to use execution-relative pathing (`process.cwd()`).

**Tech Stack:** GitHub Actions, Node.js/TypeScript, Vitest.

---

### Task 1: Setup GitHub Actions CI Workflow

**Files:**
- Create: `.github/workflows/sieve-ci.yml`

- [ ] **Step 1: Create the workflow directory**
Run: `mkdir -p .github/workflows`

- [ ] **Step 2: Create the CI workflow file**
```yaml
name: Sieve CI

on:
  push:
    branches: [ main ]
    paths:
      - 'superpowers-lab/**'
  pull_request:
    branches: [ main ]
    paths:
      - 'superpowers-lab/**'

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20'
        cache: 'npm'
        cache-dependency-path: 'superpowers-lab/package-lock.json'

    - name: Install dependencies
      run: |
        cd superpowers-lab
        npm install

    - name: Run Tests
      run: |
        cd superpowers-lab
        npm test

    - name: Run Build
      run: |
        cd superpowers-lab
        npm run build
```

- [ ] **Step 3: Commit**
```bash
git add .github/workflows/sieve-ci.yml
git commit -m "ci(sieve): add path-filtered GitHub Actions workflow"
```

---

### Task 2: Implement Build Pipeline & Binary Mapping

**Files:**
- Modify: `superpowers-lab/package.json`
- Modify: `superpowers-lab/src/sieve/index.ts`

- [ ] **Step 1: Add shebang to index.ts**
Modify: `superpowers-lab/src/sieve/index.ts`
Add at top: `#!/usr/bin/env node`

- [ ] **Step 2: Update package.json scripts and bin**
```json
{
  "name": "context-sieve",
  "version": "0.1.0",
  "main": "dist/sieve/index.js",
  "bin": {
    "context-sieve": "dist/sieve/index.js"
  },
  "scripts": {
    "test": "vitest run",
    "build": "rimraf dist && tsc",
    "dev": "ts-node src/sieve/index.ts",
    "start": "node dist/sieve/index.js"
  },
  "devDependencies": {
    "rimraf": "^5.0.5",
    ...
  }
}
```

- [ ] **Step 3: Install rimraf**
Run: `cd superpowers-lab && npm install -D rimraf`

- [ ] **Step 4: Verify build**
Run: `cd superpowers-lab && npm run build`
Expected: `dist/` directory created with compiled files.

- [ ] **Step 5: Commit**
```bash
git add superpowers-lab/package.json superpowers-lab/src/sieve/index.ts
git commit -m "feat(sieve): add build pipeline and binary mapping"
```

---

### Task 3: Refactor for Path Agnosticism

**Files:**
- Modify: `superpowers-lab/src/sieve/ledger.ts`
- Modify: `superpowers-lab/src/sieve/injector.ts`
- Modify: `superpowers-lab/src/sieve/index.ts`

- [ ] **Step 1: Update Ledger to use OS-relative global path**
```typescript
import os from 'os';
import path from 'path';

// In Ledger class
const globalPath = path.join(os.homedir(), '.sieve', 'global.json');
```

- [ ] **Step 2: Update Injector to use process.cwd()**
```typescript
// In Injector.inject
const targetPath = path.resolve(process.cwd(), targetFile);
```

- [ ] **Step 3: Update index.ts to use relative target**
Change: `Injector.inject([rule], 'superpowers-lab/.gemini_context');`
To: `Injector.inject([rule], '.gemini_context');`

- [ ] **Step 4: Run tests and verify**
Run: `cd superpowers-lab && npm test`

- [ ] **Step 5: Commit**
```bash
git add superpowers-lab/src/sieve/
git commit -m "refactor(sieve): ensure path agnosticism using process.cwd()"
```

---

### Task 4: Final Verification & "Green Build"

- [ ] **Step 1: Run full local suite**
Run: `cd superpowers-lab && npm run build && npm test`

- [ ] **Step 2: Simulate global execution**
Run: `node superpowers-lab/dist/sieve/index.js`
Verify `.gemini_context` is created in current directory.

- [ ] **Step 3: Push and trigger CI**
Run: `git push origin main`
Check GitHub Actions tab to verify the "Green Build".
