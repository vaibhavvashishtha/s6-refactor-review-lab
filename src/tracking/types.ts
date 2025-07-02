// Shared types for Trackwell's tracking service.
export type Status =
  | 'CREATED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'EXCEPTION'
  | 'RETURNED';

/** One raw event as a carrier's API returns it. `at` is an ISO-8601 UTC timestamp. */
export interface CarrierEvent {
  shipmentId: string;
  code: string;
  at: string;
}

/** A carrier event translated into Trackwell's status. */
export interface StatusEvent {
  shipmentId: string;
  status: Status;
  at: string;
}

/** What the tracking dashboard shows for one shipment. */
export interface Shipment {
  id: string;
  status: Status;
  updatedAt: string;
}

/** A failed call to a carrier API. `status` is the HTTP status, or 0 for a timeout. */
export class CarrierError extends Error {
  constructor(
    readonly status: number,
    message = `carrier returned ${status}`,
  ) {
    super(message);
    this.name = 'CarrierError';
  }
}
