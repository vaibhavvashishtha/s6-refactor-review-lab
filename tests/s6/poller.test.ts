import { describe, expect, it } from 'vitest';
import { fetchStatus, type CarrierClient } from '../../src/tracking/poller.js';
import { CarrierError } from '../../src/tracking/types.js';

const client = (events: Record<string, { code: string; at: string }[]>): CarrierClient => ({
  async getEvents(id) {
    const list = events[id];
    if (!list) throw new CarrierError(404);
    return list.map((e) => ({ shipmentId: id, ...e }));
  },
});
const sleep = async () => {};

describe('fetchStatus', () => {
  it('translates SwiftShip codes', async () => {
    const events = await fetchStatus('TW1', {
      carrier: 'swiftship',
      client: client({ TW1: [{ code: 'PKP', at: '2026-11-02T08:00:00Z' }, { code: 'DLV', at: '2026-11-03T15:00:00Z' }] }),
      sleep,
    });
    expect(events.map((e) => e.status)).toEqual(['PICKED_UP', 'DELIVERED']);
  });

  it('translates a SwiftShip hub scan', async () => {
    const events = await fetchStatus('TW4', { carrier: 'swiftship', client: client({ TW4: [{ code: 'HUB', at: '2026-11-02T08:00:00Z' }] }), sleep });
    expect(events[0]?.status).toBe('IN_TRANSIT');
  });

  it('translates Dakota codes, including a hub scan', async () => {
    const events = await fetchStatus('TW2', { carrier: 'dakota', client: client({ TW2: [{ code: '35', at: '2026-11-02T08:00:00Z' }] }), sleep });
    expect(events[0]?.status).toBe('IN_TRANSIT');
  });

  it('skips a code it does not know instead of guessing', async () => {
    const events = await fetchStatus('TW3', { carrier: 'swiftship', client: client({ TW3: [{ code: 'ZZZ', at: '2026-11-02T08:00:00Z' }] }), sleep });
    expect(events).toEqual([]);
  });
});
