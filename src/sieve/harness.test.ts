import { afterEach, describe, expect, it, vi } from 'vitest';
import { runHarness } from './harness';

describe('Context-Sieve product harness', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('passes all scaffold scenarios', () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);

    const reports = runHarness();

    expect(reports).toHaveLength(5);
    expect(reports.every((report) => report.status === 'pass')).toBe(true);
  });
});
