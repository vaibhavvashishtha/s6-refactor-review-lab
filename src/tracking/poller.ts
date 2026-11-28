// Polls a carrier for one shipment's events and translates them into Trackwell statuses.
// This is the code path INC-0611 ran through: every active shipment is polled every few minutes.
import { adapterFor } from './adapters/adapter.js';
import { POLL_RETRY, retryWithBackoff } from './retry.js';
import type { CarrierEvent, StatusEvent } from './types.js';

export type CarrierName = string;

export interface CarrierClient {
  getEvents(shipmentId: string): Promise<CarrierEvent[]>;
}

export interface PollDeps {
  carrier: CarrierName;
  client: CarrierClient;
  sleep: (ms: number) => Promise<void>;
  random?: () => number;
}

export async function getCarrierStatus(shipmentId: string, deps: PollDeps): Promise<StatusEvent[]> {
  const raw = await retryWithBackoff(() => deps.client.getEvents(shipmentId), {
    ...POLL_RETRY,
    sleep: deps.sleep,
    random: deps.random,
  });
  const adapter = adapterFor(deps.carrier);
  const events: StatusEvent[] = [];
  for (const e of raw) {
    const status = adapter.toStatus(e.code);
    if (status) events.push({ shipmentId: e.shipmentId, status, at: e.at });
    // An unknown code is skipped, not guessed; the nightly report lists them.
  }
  return events;
}
