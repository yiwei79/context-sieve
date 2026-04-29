import { describe, it, expect, beforeEach } from 'vitest';
import { SieveEngine } from './processor';

describe('SieveEngine', () => {
  let engine: SieveEngine;

  beforeEach(() => {
    engine = new SieveEngine();
  });

  it('should start in IDLE state', () => {
    expect(engine.getState()).toBe('IDLE');
  });

  it('should transition to FAILURE_DETECTED when a failure occurs', () => {
    engine.ingest('Test failed: Auth race condition');
    expect(engine.getState()).toBe('FAILURE_DETECTED');
  });

  it('should transition to AWAITING_REFLECTION and return ARC_DETECTED when a pass follows a failure', () => {
    engine.ingest('Test failed');
    const signal = engine.ingest('Test passed');
    expect(signal).toBe('ARC_DETECTED');
    expect(engine.getState()).toBe('AWAITING_REFLECTION');
  });

  it('should not detect an arc if there was no failure', () => {
    engine.ingest('File modified: auth.ts');
    const signal = engine.ingest('Test passed');
    expect(signal).toBeNull();
    expect(engine.getState()).toBe('IDLE');
  });

  it('should reset to IDLE state', () => {
    engine.ingest('Test failed');
    engine.reset();
    expect(engine.getState()).toBe('IDLE');
  });

  it('should transition to FAILURE_DETECTED if a failure occurs while AWAITING_REFLECTION', () => {
    engine.ingest('Test failed');
    engine.ingest('Test passed');
    expect(engine.getState()).toBe('AWAITING_REFLECTION');

    engine.ingest('Another test failed');
    expect(engine.getState()).toBe('FAILURE_DETECTED');
  });
});
