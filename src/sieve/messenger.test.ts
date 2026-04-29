import { it, expect, describe, vi } from 'vitest';
import { Messenger } from './messenger';

describe('Messenger', () => {
  it('should parse SIEVE_RULE signals from logs', () => {
    const callback = vi.fn();
    const messenger = new Messenger(callback);
    
    messenger.handleLine('Some random log');
    expect(callback).not.toHaveBeenCalled();
    
    messenger.handleLine('SIEVE_RULE: Always check types.');
    expect(callback).toHaveBeenCalledWith('Always check types.');
  });
});
