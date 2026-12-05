// SwiftShip status codes → Trackwell status.
import type { Status } from '../types.js';

const CODES: Record<string, Status> = {
  BKD: 'CREATED',
  PKP: 'PICKED_UP',
  ITR: 'IN_TRANSIT',
  HUB: 'IN_TRANSIT', // hub scan, sent since Nov 2026
  OFD: 'OUT_FOR_DELIVERY',
  DLV: 'DELIVERED',
  EXC: 'EXCEPTION',
  RTN: 'RETURNED',
};

export function mapSwiftShip(code: string): Status | undefined {
  return CODES[code];
}
