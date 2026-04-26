import { describe, it, expect } from 'vitest';
import { SieveEngine } from './processor';

describe('SieveEngine', () => {
  it('should detect an arc when a failure is followed by a pass', () => {
    const engine = new SieveEngine();
    engine.ingest('Test failed: Auth race condition');
    engine.ingest('File modified: auth.ts');
    const signal = engine.ingest('Test passed');
    expect(signal).toBe('ARC_DETECTED');
  });

  it('should not detect an arc if there was no failure', () => {
    const engine = new SieveEngine();
    engine.ingest('File modified: auth.ts');
    const signal = engine.ingest('Test passed');
    expect(signal).toBeNull();
  });
});
