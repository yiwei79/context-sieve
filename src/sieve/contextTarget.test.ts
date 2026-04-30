import { describe, expect, it, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { hydrateContextTarget } from './contextTarget';

describe('Context targets', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('writes replace targets and creates parent directories', () => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-target-replace-'));
    tempDirs.push(cwd);
    const targetPath = path.join(cwd, '.sieve/context.md');

    hydrateContextTarget({ path: targetPath, strategy: 'replace' }, 'rendered memory');

    expect(fs.readFileSync(targetPath, 'utf-8')).toBe('rendered memory\n');
  });

  it('updates a managed block without clobbering existing AGENTS content', () => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-target-managed-'));
    tempDirs.push(cwd);
    const targetPath = path.join(cwd, 'AGENTS.md');
    fs.writeFileSync(targetPath, '# Agent Rules\n\nKeep local instructions.\n');

    hydrateContextTarget({ path: targetPath, strategy: 'managed-block' }, 'first memory');
    hydrateContextTarget({ path: targetPath, strategy: 'managed-block' }, 'second memory');

    const content = fs.readFileSync(targetPath, 'utf-8');
    expect(content).toContain('# Agent Rules');
    expect(content).toContain('Keep local instructions.');
    expect(content).not.toContain('first memory');
    expect(content).toContain('second memory');
    expect(content.match(/CONTEXT-SIEVE:START/g)).toHaveLength(1);
  });
});
