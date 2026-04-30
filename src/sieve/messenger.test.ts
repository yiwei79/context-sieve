import { it, expect, describe, vi } from 'vitest';
import { Messenger } from './messenger';

describe('Messenger', () => {
  it('should parse SIEVE_RULE signals and associate them with the most recent request', () => {
    const callback = vi.fn();
    const messenger = new Messenger(callback);
    
    messenger.requestReflection('req-123');
    messenger.handleLine('SIEVE_RULE: Always check types.');
    
    expect(callback).toHaveBeenCalledWith('Always check types.', 'req-123');
  });

  it('should handle multiple requests and use the most recent one', () => {
    const callback = vi.fn();
    const messenger = new Messenger(callback);
    
    messenger.requestReflection('req-1');
    messenger.requestReflection('req-2');
    
    messenger.handleLine('SIEVE_RULE: Rule for req-2');
    expect(callback).toHaveBeenCalledWith('Rule for req-2', 'req-2');
  });

  it('should clear the request after it is handled', () => {
    const callback = vi.fn();
    const messenger = new Messenger(callback);
    
    messenger.requestReflection('req-1');
    messenger.handleLine('SIEVE_RULE: Rule 1');
    expect(callback).toHaveBeenCalledTimes(1);

    messenger.handleLine('SIEVE_RULE: Rule 2');
    // Callback should not be called again because req-1 was cleared and no new request was made
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should include the reflection request ID in the prompt', () => {
    const messenger = new Messenger(vi.fn());
    
    // Default when no requests
    expect(messenger.getPrompt()).toContain('[ID: unknown]');

    // Specific ID
    expect(messenger.getPrompt('req-abc')).toContain('[ID: req-abc]');

    // Most recent ID from state
    messenger.requestReflection('req-recent');
    expect(messenger.getPrompt()).toContain('[ID: req-recent]');
  });

  it('should expire stale reflection requests', () => {
    let now = 1000;
    const expired = vi.fn();
    const callback = vi.fn();
    const messenger = new Messenger(callback, {
      now: () => now,
      reflectionTimeoutMs: 50,
      onReflectionExpired: expired,
    });

    messenger.requestReflection('req-timeout');
    now = 1049;
    expect(messenger.expireStaleRequests()).toEqual([]);

    now = 1050;
    expect(messenger.expireStaleRequests()).toEqual(['req-timeout']);
    expect(expired).toHaveBeenCalledWith('req-timeout');

    messenger.handleLine('SIEVE_RULE: Too late');
    expect(callback).not.toHaveBeenCalled();
  });

  it('should expose the latest pending reflection request', () => {
    const messenger = new Messenger(vi.fn());

    expect(messenger.getLatestPendingRequestId()).toBeUndefined();
    messenger.requestReflection('req-1');
    messenger.requestReflection('req-2');

    expect(messenger.getLatestPendingRequestId()).toBe('req-2');
  });
});
