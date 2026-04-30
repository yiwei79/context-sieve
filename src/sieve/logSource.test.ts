import { describe, expect, it } from 'vitest';
import { createLogSource } from './logSource';

describe('Log source adapters', () => {
  it('creates a tail-backed log source behind the common interface', () => {
    const source = createLogSource({ type: 'tail', path: '/tmp/context-sieve-logs' });

    expect(source.description).toBe('/tmp/context-sieve-logs');
    expect(typeof source.start).toBe('function');
    expect(typeof source.stop).toBe('function');
  });
});
