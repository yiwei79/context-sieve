import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { collectStatus, formatStatus } from './status';

describe('Status diagnostics', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  function createTempProject() {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-status-'));
    tempDirs.push(cwd);
    return cwd;
  }

  it('reports default project health without creating project state', () => {
    const cwd = createTempProject();

    const report = collectStatus(cwd);

    expect(report.summary.errors).toBe(0);
    expect(report.items).toContainEqual(expect.objectContaining({
      level: 'ok',
      label: 'Config',
      message: expect.stringContaining('provider-neutral defaults'),
    }));
    expect(report.items).toContainEqual(expect.objectContaining({
      level: 'warn',
      label: 'Log Source',
      message: expect.stringContaining('does not exist yet'),
    }));
    expect(fs.existsSync(path.join(cwd, '.sieve'))).toBe(false);
  });

  it('reports ledger diagnostics and log file counts', () => {
    const cwd = createTempProject();
    const sieveDir = path.join(cwd, '.sieve');
    const logDir = path.join(sieveDir, 'logs');
    fs.mkdirSync(logDir, { recursive: true });
    fs.writeFileSync(path.join(logDir, 'agent.log'), '');
    fs.writeFileSync(path.join(sieveDir, 'memory.jsonl'), '{not-json\n');

    const report = collectStatus(cwd);
    const output = formatStatus(report);

    expect(report.summary.errors).toBe(0);
    expect(report.summary.warnings).toBe(1);
    expect(output).toContain('exists with 1 .log file(s)');
    expect(output).toContain('1 diagnostic(s)');
  });

  it('reports invalid config as a hard error', () => {
    const cwd = createTempProject();
    fs.mkdirSync(path.join(cwd, '.sieve'), { recursive: true });
    fs.writeFileSync(path.join(cwd, '.sieve/config.json'), '{not-json');

    const report = collectStatus(cwd);

    expect(report.summary.errors).toBe(1);
    expect(formatStatus(report)).toContain('ERROR  Config:');
  });
});
