// Turns status events into what the dashboard shows. Events arrive in order from the queue.
import type { Shipment, StatusEvent } from './types.js';

export function applyEvent(_current: Shipment | undefined, event: StatusEvent): Shipment {
  return { id: event.shipmentId, status: event.status, updatedAt: event.at };
}

export function project(events: StatusEvent[], start = new Map<string, Shipment>()): Map<string, Shipment> {
  const shipments = new Map(start);
  for (const e of events) shipments.set(e.shipmentId, applyEvent(shipments.get(e.shipmentId), e));
  return shipments;
}
