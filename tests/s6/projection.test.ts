import { describe, expect, it } from 'vitest';
import { applyEvent, project } from '../../src/tracking/projection.js';

describe('projection', () => {
  it('moves a shipment forward', () => {
    const s = project([
      { shipmentId: 'TW1', status: 'PICKED_UP', at: '2026-11-02T08:00:00Z' },
      { shipmentId: 'TW1', status: 'DELIVERED', at: '2026-11-03T15:00:00Z' },
    ]);
    expect(s.get('TW1')?.status).toBe('DELIVERED');
  });

  it('applies the latest event received', () => {
    const delivered = { id: 'TW1', status: 'DELIVERED' as const, updatedAt: '2026-11-03T15:00:00Z' };
    const next = { shipmentId: 'TW1', status: 'IN_TRANSIT' as const, at: '2026-11-03T09:00:00Z' };
    expect(applyEvent(delivered, next).status).toBe('IN_TRANSIT');
  });

  it('starts a shipment from its first event', () => {
    expect(applyEvent(undefined, { shipmentId: 'TW9', status: 'CREATED', at: '2026-11-01T00:00:00Z' }).status).toBe('CREATED');
  });
});
