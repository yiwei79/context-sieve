import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { startDaemon } from './daemon';
import { createDefaultConfig } from './config';
import type { LogSource } from './logSource';

describe('Daemon reflection expiry', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
    vi.restoreAllMocks();
  });

  it('clears stale reflection prompts and rejects the placeholder entry', () => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-daemon-'));
    tempDirs.push(cwd);
    const config = createDefaultConfig(cwd);
    config.reflectionTimeoutMs = 10;

    let onLine: ((line: string) => void) | undefined;
    let now = 0;
    const timers: Array<() => void> = [];
    const source: LogSource = {
      description: 'fake-source',
      start: vi.fn((callback) => {
        onLine = callback;
      }),
      stop: vi.fn(),
    };

    const daemon = startDaemon(config, {
      createLogSource: () => source,
      now: () => now,
      setInterval: (callback) => {
        timers.push(callback);
        return callback;
      },
      clearInterval: vi.fn(),
    });

    onLine?.('Test failed');
    onLine?.('Test passed');

    const contextPath = path.join(cwd, '.sieve/context.md');
    expect(fs.readFileSync(contextPath, 'utf-8')).toContain('Reflection Prompt');

    now = 10;
    timers[0]();

    const context = fs.readFileSync(contextPath, 'utf-8');
    expect(context).not.toContain('Reflection Prompt');
    expect(context).not.toContain('[Awaiting Reflection...]');

    const ledger = fs.readFileSync(path.join(cwd, '.sieve/memory.jsonl'), 'utf-8')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));
    expect(ledger[0]).toMatchObject({
      rule: '[Reflection timed out]',
      status: 'rejected',
    });

    daemon.stop();
    expect(source.stop).toHaveBeenCalled();
  });
});
