import { describe, expect, it } from 'vitest';
import { POLL_RETRY, retryWithBackoff } from '../../src/tracking/retry.js';
import { CarrierError } from '../../src/tracking/types.js';

function failing(statuses: number[]) {
  let calls = 0;
  const fn = async () => {
    const status = statuses[calls++];
    if (status === undefined) return 'ok';
    throw new CarrierError(status);
  };
  return { fn, calls: () => calls };
}

describe('retryWithBackoff', () => {
  it('stops after the allowed attempts on a 503', async () => {
    const waits: number[] = [];
    const { fn, calls } = failing([503, 503, 503, 503]);
    await expect(
      retryWithBackoff(fn, { ...POLL_RETRY, sleep: async (ms) => void waits.push(ms), random: () => 1 }),
    ).rejects.toThrow('503');
    expect(calls()).toBe(3);
    expect(waits).toEqual([500, 1000]);
  });

  it('does not retry a 404', async () => {
    const { fn, calls } = failing([404]);
    await expect(retryWithBackoff(fn, { ...POLL_RETRY, sleep: async () => {} })).rejects.toThrow('404');
    expect(calls()).toBe(1);
  });

  it('returns once the carrier recovers', async () => {
    const { fn, calls } = failing([503]);
    await expect(retryWithBackoff(fn, { ...POLL_RETRY, sleep: async () => {} })).resolves.toBe('ok');
    expect(calls()).toBe(2);
  });

  it('never waits longer than maxMs', async () => {
    const waits: number[] = [];
    const { fn } = failing([500, 500, 500, 500, 500, 500]);
    await expect(
      retryWithBackoff(fn, { attempts: 6, baseMs: 1000, maxMs: 4000, sleep: async (ms) => void waits.push(ms), random: () => 1 }),
    ).rejects.toThrow();
    expect(Math.max(...waits)).toBe(4000);
  });
});
