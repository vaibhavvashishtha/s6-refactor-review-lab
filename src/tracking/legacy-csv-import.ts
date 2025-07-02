// Imported carrier CSV manifests before the APIs existed (2023). Nothing calls this any more.
import type { CarrierEvent } from './types.js';

export function parseManifest(csv: string): CarrierEvent[] {
  return csv
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => {
      const [shipmentId = '', code = '', at = ''] = line.split(',');
      return { shipmentId, code, at };
    });
}
