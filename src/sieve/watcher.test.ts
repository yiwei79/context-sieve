import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Watcher } from './watcher';
import fs from 'fs';
import os from 'os';
import path from 'path';

describe('Watcher', () => {
  let logDir: string;
  let logFile: string;

  beforeEach(() => {
    logDir = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-watcher-'));
    logFile = path.join(logDir, 'test.log');
    fs.writeFileSync(logFile, '');
  });

  afterEach(() => {
    fs.rmSync(logDir, { recursive: true, force: true });
  });

  it('should detect new lines appended to a file', async () => {
    const watcher = new Watcher(logDir);
    const onLine = vi.fn();

    watcher.start(onLine);
    fs.appendFileSync(logFile, 'Test log line\n');

    await vi.waitFor(() => {
      expect(onLine).toHaveBeenCalledWith(expect.stringContaining('Test log line'));
    });

    watcher.stop();
  });

  it('starts existing log files at the end of file', async () => {
    fs.writeFileSync(logFile, 'Existing line\n');
    const watcher = new Watcher(logDir);
    const onLine = vi.fn();

    watcher.start(onLine);
    fs.appendFileSync(logFile, 'New line\n');

    await vi.waitFor(() => {
      expect(onLine).toHaveBeenCalledWith('New line');
    });

    expect(onLine).not.toHaveBeenCalledWith('Existing line');
    watcher.stop();
  });

  it('reads newly created log files from the beginning', async () => {
    const watcher = new Watcher(logDir);
    const onLine = vi.fn();

    watcher.start(onLine);
    fs.writeFileSync(path.join(logDir, 'new.log'), 'Created line\n');

    await vi.waitFor(() => {
      expect(onLine).toHaveBeenCalledWith('Created line');
    });

    watcher.stop();
  });

  it('buffers partial lines until a newline is written', async () => {
    const watcher = new Watcher(logDir);
    const onLine = vi.fn();

    watcher.start(onLine);
    fs.appendFileSync(logFile, 'Partial');

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onLine).not.toHaveBeenCalled();

    fs.appendFileSync(logFile, ' line\n');

    await vi.waitFor(() => {
      expect(onLine).toHaveBeenCalledWith('Partial line');
    });

    watcher.stop();
  });

  it('continues reading after log truncation', async () => {
    const watcher = new Watcher(logDir);
    const onLine = vi.fn();

    watcher.start(onLine);
    fs.appendFileSync(logFile, 'Before truncate\n');

    await vi.waitFor(() => {
      expect(onLine).toHaveBeenCalledWith('Before truncate');
    });

    fs.writeFileSync(logFile, 'After truncate\n');

    await vi.waitFor(() => {
      expect(onLine).toHaveBeenCalledWith('After truncate');
    });

    watcher.stop();
  });
});
