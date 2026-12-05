// Turns status events into what the dashboard shows. Carriers send events late and out of order
// (webhook retries, hub scanners that upload in batches), so an event older than the status we
// already show is ignored. PR 214 change 4 removed this; see docs/s6/decision-record.md.
import type { Shipment, StatusEvent } from './types.js';

export function applyEvent(current: Shipment | undefined, event: StatusEvent): Shipment {
  if (current && event.at < current.updatedAt) return current; // a late event: keep the newer status
  return { id: event.shipmentId, status: event.status, updatedAt: event.at };
}

export function project(events: StatusEvent[], start = new Map<string, Shipment>()): Map<string, Shipment> {
  const shipments = new Map(start);
  for (const e of events) shipments.set(e.shipmentId, applyEvent(shipments.get(e.shipmentId), e));
  return shipments;
}
