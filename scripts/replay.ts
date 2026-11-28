// npm run replay -- <scenario> | all
// Replays a recorded failure against the code in this checkout and compares the result with the
// baseline captured on main before any refactor (docs/s6/baseline.json). Same input, same numbers, every run.
//   inc-0611     the carrier answers 503 to everything, as on the outage day (11 Jun 2025)
//   late-events  carriers deliver scans late and out of order, as they do every day
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { getCarrierStatus, type CarrierClient } from '../src/tracking/poller.js';
import { project } from '../src/tracking/projection.js';
import { CarrierError, type StatusEvent } from '../src/tracking/types.js';

const root = resolve(import.meta.dirname, '..');
const baselineFile = join(root, 'docs/s6/baseline.json');
const ACTIVE_SHIPMENTS = 50_000;

type Result = Record<string, number | string>;

async function inc0611(): Promise<Result> {
  let calls = 0;
  const waits: number[] = [];
  const down: CarrierClient = {
    async getEvents() {
      calls++;
      throw new CarrierError(503);
    },
  };
  await getCarrierStatus('TW-1', { carrier: 'swiftship', client: down, sleep: async (ms) => void waits.push(ms), random: () => 1 }).catch(() => {});
  const perPoll = calls;
  const waitList = waits.join(', ') || 'none';

  calls = 0;
  const unknown: CarrierClient = {
    async getEvents() {
      calls++;
      throw new CarrierError(404);
    },
  };
  await getCarrierStatus('TW-404', { carrier: 'swiftship', client: unknown, sleep: async () => {} }).catch(() => {});

  return {
    'carrier calls per failed poll': perPoll,
    'waits between calls (ms)': waitList,
    'calls for an unknown shipment (404)': calls,
    [`carrier calls in one polling cycle at ${ACTIVE_SHIPMENTS.toLocaleString('en-US')} shipments`]: perPoll * ACTIVE_SHIPMENTS,
  };
}

async function lateEvents(): Promise<Result> {
  // 500 shipments delivered on 3 Nov. For every 13th, the carrier's hub scanner uploads an older
  // in-transit scan after the delivery (it happens daily: batch uploads, webhook retries).
  const events: StatusEvent[] = [];
  for (let i = 0; i < 500; i++) {
    const id = `TW-${1000 + i}`;
    events.push({ shipmentId: id, status: 'IN_TRANSIT', at: '2026-11-02T10:00:00Z' });
    events.push({ shipmentId: id, status: 'DELIVERED', at: '2026-11-03T15:00:00Z' });
    if (i % 13 === 0) events.push({ shipmentId: id, status: 'IN_TRANSIT', at: '2026-11-03T09:00:00Z' });
  }
  const shown = project(events);
  const delivered = [...shown.values()].filter((s) => s.status === 'DELIVERED').length;
  return {
    'shipments delivered': 500,
    'shown as delivered on the dashboard': delivered,
    'delivered shipments shown as in transit again': 500 - delivered,
  };
}

const scenarios: Record<string, { title: string; run: () => Promise<Result> }> = {
  'inc-0611': { title: 'the carrier answers 503 to every request, as on 11 Jun 2025', run: inc0611 },
  'late-events': { title: 'late and out-of-order scans for 500 delivered shipments', run: lateEvents },
};

const arg = process.argv[2];
const capture = process.argv.includes('--capture');
const names = arg === 'all' ? Object.keys(scenarios) : arg && scenarios[arg] ? [arg] : [];
if (names.length === 0) {
  console.error(`Which scenario? npm run replay -- <${Object.keys(scenarios).join(' | ')} | all>`);
  process.exit(2);
}

const baseline: Record<string, Result> = JSON.parse(readFileSync(baselineFile, 'utf8'));
let changed = 0;
for (const name of names) {
  const s = scenarios[name]!;
  const result = await s.run();
  console.log(`Replay ${name} · ${s.title}`);
  if (capture) {
    baseline[name] = result;
    for (const [k, v] of Object.entries(result)) console.log(`  ${k}: ${v}`);
    continue;
  }
  const base = baseline[name] ?? {};
  for (const [k, v] of Object.entries(result)) {
    const same = String(base[k]) === String(v);
    if (!same) changed++;
    console.log(`  ${same ? '✓' : '✗'} ${k}: ${v}${same ? '' : `   (baseline on main: ${base[k]})`}`);
  }
  console.log();
}
if (capture) {
  writeFileSync(baselineFile, JSON.stringify(baseline, null, 2) + '\n');
  console.log(`Baseline written to docs/s6/baseline.json`);
} else if (changed === 0) {
  console.log('✓ SAME AS BASELINE');
} else {
  console.log(`✗ CHANGED FROM BASELINE: ${changed} line(s). A refactor should not change behaviour: find out why.`);
  process.exit(1);
}
