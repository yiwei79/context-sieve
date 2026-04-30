import { describe, expect, it, vi, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createCli } from './cli';
import { Ledger } from './ledger';

describe('CLI config ergonomics', () => {
  const tempDirs: string[] = [];

  function createTempProject(prefix: string) {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
    tempDirs.push(cwd);
    return cwd;
  }

  function createLedger(cwd: string) {
    return new Ledger(path.join(cwd, '.sieve/memory.jsonl'));
  }

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('writes legacy Gemini config from init without starting the daemon', async () => {
    const cwd = createTempProject('context-sieve-cli-init-');
    const startDaemon = vi.fn();
    const output = vi.fn();
    const cli = createCli({ cwd, startDaemon, output });

    await cli.parseAsync(['node', 'context-sieve', 'init', '--profile', 'legacy-gemini']);

    expect(startDaemon).not.toHaveBeenCalled();
    expect(output).toHaveBeenCalledWith(expect.stringContaining('.sieve/config.json'));
    const raw = JSON.parse(fs.readFileSync(path.join(cwd, '.sieve/config.json'), 'utf-8'));
    expect(raw.logSources[0].path).toBe('.gemini/logs');
    expect(raw.contextTargets[0].path).toBe('.gemini_context');
  });

  it('starts the daemon with a runtime profile override', async () => {
    const cwd = createTempProject('context-sieve-cli-run-');
    const startDaemon = vi.fn();
    const cli = createCli({ cwd, startDaemon, output: vi.fn() });

    await cli.parseAsync(['node', 'context-sieve', '--profile', 'legacy-gemini']);

    expect(startDaemon).toHaveBeenCalledTimes(1);
    const config = startDaemon.mock.calls[0][0];
    expect(config.logSources[0].path).toBe(path.join(cwd, '.gemini/logs'));
    expect(config.contextTargets[0].path).toBe(path.join(cwd, '.gemini_context'));
  });

  it('prints status without starting the daemon', async () => {
    const cwd = createTempProject('context-sieve-cli-status-');
    const startDaemon = vi.fn();
    const output = vi.fn();
    const setExitCode = vi.fn();
    const cli = createCli({ cwd, startDaemon, output, setExitCode });

    await cli.parseAsync(['node', 'context-sieve', 'status']);

    expect(startDaemon).not.toHaveBeenCalled();
    expect(output).toHaveBeenCalledWith(expect.stringContaining('Context-Sieve Status'));
    expect(output).toHaveBeenCalledWith(expect.stringContaining('Log Source'));
    expect(setExitCode).not.toHaveBeenCalled();
  });

  it('lists pending review entries without starting the daemon', async () => {
    const cwd = createTempProject('context-sieve-cli-review-list-');
    const entry = createLedger(cwd).add({ rule: 'Review provider-neutral context.' });
    const startDaemon = vi.fn();
    const output = vi.fn();
    const cli = createCli({ cwd, startDaemon, output });

    await cli.parseAsync(['node', 'context-sieve', 'review']);

    expect(startDaemon).not.toHaveBeenCalled();
    expect(output).toHaveBeenCalledWith(expect.stringContaining(entry.id));
    expect(output).toHaveBeenCalledWith(expect.stringContaining('Review provider-neutral context.'));
  });

  it('reports malformed ledger lines during review listing', async () => {
    const cwd = createTempProject('context-sieve-cli-review-diagnostics-');
    const ledgerPath = path.join(cwd, '.sieve/memory.jsonl');
    fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
    fs.writeFileSync(ledgerPath, '{not-json\n');
    const output = vi.fn();
    const cli = createCli({ cwd, startDaemon: vi.fn(), output });

    await cli.parseAsync(['node', 'context-sieve', 'review']);

    expect(output).toHaveBeenCalledWith(expect.stringContaining('Ledger diagnostics:'));
    expect(output).toHaveBeenCalledWith(expect.stringContaining('line 1: Malformed JSON.'));
    expect(output).toHaveBeenCalledWith('No pending rules.');
  });

  it('approves a pending review entry and rehydrates context', async () => {
    const cwd = createTempProject('context-sieve-cli-review-approve-');
    const entry = createLedger(cwd).add({ rule: 'Approved lessons hydrate as verified invariants.' });
    const cli = createCli({ cwd, startDaemon: vi.fn(), output: vi.fn() });

    await cli.parseAsync(['node', 'context-sieve', 'review', 'approve', entry.id]);

    const entries = createLedger(cwd).getAll();
    const context = fs.readFileSync(path.join(cwd, '.sieve/context.md'), 'utf-8');
    expect(entries[0].status).toBe('approved');
    expect(context).toContain('Verified Invariants');
    expect(context).toContain('Approved lessons hydrate as verified invariants.');
    expect(context).not.toContain('Proposed Lessons');
  });

  it('edits a pending review entry without approving it', async () => {
    const cwd = createTempProject('context-sieve-cli-review-edit-');
    const entry = createLedger(cwd).add({ rule: 'Old pending lesson.' });
    const cli = createCli({ cwd, startDaemon: vi.fn(), output: vi.fn() });

    await cli.parseAsync(['node', 'context-sieve', 'review', 'edit', entry.id, 'Edited', 'pending', 'lesson.']);

    const entries = createLedger(cwd).getAll();
    const context = fs.readFileSync(path.join(cwd, '.sieve/context.md'), 'utf-8');
    expect(entries[0].status).toBe('pending');
    expect(entries[0].rule).toBe('Edited pending lesson.');
    expect(context).toContain('Proposed Lessons');
    expect(context).toContain('Edited pending lesson.');
    expect(context).not.toContain('Old pending lesson.');
  });

  it('rejects a pending review entry and removes it from hydrated context', async () => {
    const cwd = createTempProject('context-sieve-cli-review-reject-');
    const entry = createLedger(cwd).add({ rule: 'Rejected lessons must not hydrate.' });
    const cli = createCli({ cwd, startDaemon: vi.fn(), output: vi.fn() });

    await cli.parseAsync(['node', 'context-sieve', 'review', 'reject', entry.id]);

    const entries = createLedger(cwd).getAll();
    const context = fs.readFileSync(path.join(cwd, '.sieve/context.md'), 'utf-8');
    expect(entries[0].status).toBe('rejected');
    expect(context).not.toContain('Rejected lessons must not hydrate.');
  });
});
