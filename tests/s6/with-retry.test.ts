import { describe, expect, it } from 'vitest';
import { withRetry } from '../../src/shared/with-retry.js';

describe('withRetry', () => {
  it('returns the result once a call succeeds', async () => {
    let calls = 0;
    const result = await withRetry(async () => {
      if (++calls < 3) throw new Error('flaky');
      return 'ok';
    }, { sleep: async () => {} });
    expect(result).toBe('ok');
    expect(calls).toBe(3);
  });

  it('throws the last error when every call fails', async () => {
    await expect(withRetry(async () => { throw new Error('down'); }, { attempts: 2, sleep: async () => {} })).rejects.toThrow('down');
  });
});
