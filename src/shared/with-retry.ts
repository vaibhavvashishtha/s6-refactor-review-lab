// One retry helper for the whole codebase (replaces the per-module helpers).
export interface WithRetryOptions {
  attempts?: number; // retries after the first call
  delayMs?: number;
  sleep?: (ms: number) => Promise<void>;
}

export async function withRetry<T>(fn: () => Promise<T>, opts: WithRetryOptions = {}): Promise<T> {
  const { attempts = 5, delayMs = 100, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = opts;
  let lastError: unknown;
  for (let i = 0; i <= attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < attempts) await sleep(delayMs);
    }
  }
  throw lastError;
}
