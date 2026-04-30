# Design Specification: Context-Sieve Productization & CI/CD

**Date:** 2026-04-26
**Status:** Partially historical; Phase 4 owns remaining CI/release hardening
**Topic:** Transitioning Context-Sieve from Lab Experiment to Distributed Product

## 1. Goal
Prepare Context-Sieve for public distribution via NPM and establish a robust CI/CD pipeline within the existing monorepo to ensure reliability during the "Incubator" phase.

## 0. Reconciliation Note
Build pipeline and `bin` mapping are implemented in the dedicated repo. The CI details in this spec reference the old monorepo `superpowers-lab` path and are no longer the desired implementation. Add dedicated-repo CI under Phase 4 instead.

## 2. CI/CD Pipeline Design
A GitHub Actions workflow will be implemented to provide automated verification.

### 2.1 Workflow Configuration
- **Path:** `.github/workflows/sieve-ci.yml`
- **Triggers:**
    - `push` to `main` branch.
    - `pull_request` to `main` branch.
    - **Path Filter:** Only run if changes occur in `superpowers-lab/**`.
- **Jobs:**
    - **Test Job:**
        - Environment: `ubuntu-latest`.
        - Node Version: `20.x`.
        - Steps:
            1. Checkout repository.
            2. Cache npm dependencies.
            3. `cd superpowers-lab && npm install`.
            4. `npm test` (Runs Vitest suite).
            5. `npm run build` (Ensures TypeScript compilation).

## 3. Productization (NPM Readiness)
To make Context-Sieve a viable product, the codebase must be decoupled from the lab environment.

### 3.1 Bin Mapping
The `package.json` will be updated to expose the CLI:
- `"bin": { "context-sieve": "dist/sieve/index.js" }`
- Add a "shebang" (`#!/usr/bin/env node`) to `src/sieve/index.ts`.

### 3.2 Path Agnosticism
- All file operations in `Ledger` and `Injector` must transition from relative-to-source paths to relative-to-execution paths using `process.cwd()`.
- Default storage paths:
    - **Global:** `path.join(os.homedir(), '.sieve', 'global.json')`
    - **Local:** `path.join(process.cwd(), '.sieve', 'memory.jsonl')`

### 3.3 Build Pipeline
- Implement a `build` script in `package.json` that clears `dist/` and runs `tsc`.

## 4. Extraction Strategy
- **Phase 1 (Stabilization):** CI/CD runs inside the monorepo.
- **Phase 2 (Release):** Once the build is "Green," the `superpowers-lab` directory will be extracted into a dedicated GitHub repository (`yiwei79/context-sieve`).

## 5. Success Criteria
- **Automated Verification:** Every commit to the lab triggers a passing test suite in GitHub Actions.
- **CLI Portability:** The tool can be run via `ts-node src/sieve/index.ts` from any directory and correctly identifies the local `.sieve/` context.
- **Zero Leakage:** CI/CD runs remain isolated and do not conflict with other monorepo projects.
