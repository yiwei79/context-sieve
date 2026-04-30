import { describe, expect, it, vi, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createCli } from './cli';

describe('CLI config ergonomics', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('writes legacy Gemini config from init without starting the daemon', async () => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-cli-init-'));
    tempDirs.push(cwd);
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
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-cli-run-'));
    tempDirs.push(cwd);
    const startDaemon = vi.fn();
    const cli = createCli({ cwd, startDaemon, output: vi.fn() });

    await cli.parseAsync(['node', 'context-sieve', '--profile', 'legacy-gemini']);

    expect(startDaemon).toHaveBeenCalledTimes(1);
    const config = startDaemon.mock.calls[0][0];
    expect(config.logSources[0].path).toBe(path.join(cwd, '.gemini/logs'));
    expect(config.contextTargets[0].path).toBe(path.join(cwd, '.gemini_context'));
  });
});
