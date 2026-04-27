import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Watcher } from './watcher';
import fs from 'fs';
import path from 'path';

describe('Watcher', () => {
  const logDir = path.resolve(__dirname, '../../test_logs');
  const logFile = path.join(logDir, 'test.log');

  beforeEach(() => {
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
    fs.writeFileSync(logFile, '');
  });

  afterEach(() => {
    if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
    if (fs.existsSync(logDir)) {
      try {
        fs.rmdirSync(logDir);
      } catch (e) {
        // Directory might not be empty if other tests are running
      }
    }
  });

  it('should detect new lines appended to a file', async () => {
    const watcher = new Watcher(logDir);
    const onLine = vi.fn();
    
    watcher.start(onLine);
    
    // Give tail a moment to start
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Simulate log write
    fs.appendFileSync(logFile, 'Test log line\n');
    
    // Wait for stream to process
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    expect(onLine).toHaveBeenCalledWith(expect.stringContaining('Test log line'));
    watcher.stop();
  }, 10000);
});
