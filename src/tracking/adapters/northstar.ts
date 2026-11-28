// NorthStar Express status codes → Trackwell status.
import type { Status } from '../types.js';

const CODES: Record<string, Status> = {
  NS_BOOKED: 'CREATED',
  NS_COLLECTED: 'PICKED_UP',
  NS_LINEHAUL: 'IN_TRANSIT',
  NS_HUB: 'IN_TRANSIT',
  NS_OUT: 'OUT_FOR_DELIVERY',
  NS_POD: 'DELIVERED',
  NS_NDR: 'EXCEPTION',
  NS_RTO: 'RETURNED',
};

export function mapNorthStar(code: string): Status | undefined {
  return CODES[code];
}
