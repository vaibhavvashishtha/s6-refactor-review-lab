// Dakota Couriers status codes → Trackwell status.
import type { Status } from '../types.js';

const CODES: Record<string, Status> = {
  '10': 'CREATED',
  '20': 'PICKED_UP',
  '30': 'IN_TRANSIT',
  '35': 'IN_TRANSIT', // hub scan
  '40': 'OUT_FOR_DELIVERY',
  '50': 'DELIVERED',
  '90': 'EXCEPTION',
  '95': 'RETURNED',
};

export function mapDakota(code: string): Status | undefined {
  return CODES[code];
}
