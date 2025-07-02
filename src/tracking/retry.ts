// Retries for calls to carrier APIs. Added after INC-0611 (see docs/s6/incident-INC-0611.md):
// a bounded number of attempts, exponential backoff with jitter, and only for errors that can pass.
import { CarrierError } from './types.js';

export interface RetryOptions {
  attempts: number; // total calls, including the first
  baseMs: number; // wait before the second call
  maxMs: number; // longest single wait
  sleep: (ms: number) => Promise<void>;
  random?: () => number; // 0..1, for jitter; tests pass a fixed value
}

/** 5xx, 429 and timeouts can pass if we wait. A 4xx (an unknown shipment, a bad request) will not. */
export function isTransient(err: unknown): boolean {
  if (!(err instanceof CarrierError)) return false;
  return err.status === 0 || err.status === 429 || err.status >= 500;
}

export async function retryWithBackoff<T>(fn: () => Promise<T>, opts: RetryOptions): Promise<T> {
  const random = opts.random ?? Math.random;
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt >= opts.attempts || !isTransient(err)) throw err;
      const cap = Math.min(opts.maxMs, opts.baseMs * 2 ** (attempt - 1));
      await opts.sleep(Math.round(cap / 2 + (random() * cap) / 2)); // "equal jitter"
    }
  }
}

/** The carrier status poll: 3 calls at most, waiting about 0.5 s then 1 s. */
export const POLL_RETRY = { attempts: 3, baseMs: 500, maxMs: 4000 } as const;
