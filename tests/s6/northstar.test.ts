import { describe, expect, it } from 'vitest';
import { mapNorthStar } from '../../src/tracking/adapters/northstar.js';

describe('NorthStar Express adapter', () => {
  it.each([
    ['NS_BOOKED', 'CREATED'],
    ['NS_COLLECTED', 'PICKED_UP'],
    ['NS_LINEHAUL', 'IN_TRANSIT'],
    ['NS_HUB', 'IN_TRANSIT'],
    ['NS_OUT', 'OUT_FOR_DELIVERY'],
    ['NS_POD', 'DELIVERED'],
    ['NS_NDR', 'EXCEPTION'],
    ['NS_RTO', 'RETURNED'],
  ])('maps %s to %s', (code, status) => {
    expect(mapNorthStar(code)).toBe(status);
  });

  it('returns nothing for a code it does not know', () => {
    expect(mapNorthStar('NS_SOMETHING_NEW')).toBeUndefined();
  });
});
