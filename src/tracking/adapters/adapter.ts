// One adapter per carrier: its name and how its status codes map to Trackwell's.
import type { Status } from '../types.js';
import { mapDakota } from './dakota.js';
import { mapNorthStar } from './northstar.js';
import { mapSwiftShip } from './swiftship.js';

export interface CarrierAdapter {
  name: string;
  toStatus(code: string): Status | undefined;
}

export const adapters: Record<string, CarrierAdapter> = {
  swiftship: { name: 'swiftship', toStatus: mapSwiftShip },
  dakota: { name: 'dakota', toStatus: mapDakota },
  northstar: { name: 'northstar', toStatus: mapNorthStar },
};

export function adapterFor(name: string): CarrierAdapter {
  const adapter = adapters[name];
  if (!adapter) throw new Error(`No adapter for carrier ${name}`);
  return adapter;
}
