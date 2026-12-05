// npm run decisions -- --check
// The review rule after INC-0611, as code: every change in PR 214 has a decision, a reason, and evidence
// (a command and what it showed). Words like "LGTM" or "looks fine" are reassurance, not evidence.
// A change that touches a path named in the incident report can't be accepted without a replay.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { prChanges } from './pr.js';

const root = resolve(import.meta.dirname, '..');
const file = join(root, 'docs/s6/decisions.md');
const checklist = readFileSync(join(root, 'docs/s6/review-checklist.md'), 'utf8');
const incidentPaths = [...(checklist.match(/^Incident paths:(.*)$/m)?.[1] ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
const REASSURANCE = /\b(lgtm|looks (good|fine|ok)|should be (fine|ok)|seems (fine|ok)|trust(ed)? (it|the ai|claude)|probably)\b/i;
const DECISIONS = ['accept', 'accept with edit', 'reject'];

const rows = readFileSync(file, 'utf8')
  .split('\n')
  .filter((l) => /^\|\s*\d+\s*\|/.test(l))
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

const changes = prChanges();
const problems: string[] = [];
let ok = 0;
for (const change of changes) {
  const row = rows.find((r) => Number(r[0]) === change.n);
  const label = `Change ${change.n} (${change.subject})`;
  const before = problems.length;
  if (!row) {
    problems.push(`${label}: no row in docs/s6/decisions.md`);
    continue;
  }
  const [, , decision = '', why = '', command = '', saw = ''] = row;
  const d = decision.toLowerCase().replace(/\*/g, '');
  if (!DECISIONS.includes(d)) problems.push(`${label}: decision must be Accept, Accept with edit or Reject (found "${decision}")`);
  if (!why) problems.push(`${label}: no reason`);
  if (!/`[^`]+`/.test(command)) problems.push(`${label}: evidence needs a command in backticks`);
  if (!saw) problems.push(`${label}: evidence needs what you saw when you ran it`);
  for (const [name, text] of [['reason', why], ['evidence', saw]] as const)
    if (REASSURANCE.test(text)) problems.push(`${label}: the ${name} is reassurance ("${text.match(REASSURANCE)![0]}"), not evidence`);
  const touchesIncident = change.files.some((f) => incidentPaths.some((p) => f.includes(p)));
  if (touchesIncident && d.startsWith('accept') && !/npm run replay/.test(command))
    problems.push(`${label}: touches an incident path (${incidentPaths.join(', ')}); accepting it needs a replay as evidence`);
  if (problems.length === before) ok++;
}

console.log(`Decisions for PR 214 · docs/s6/decisions.md\n`);
console.log(`${ok === changes.length ? '✓' : '✗'} every decision cites evidence (${ok}/${changes.length})`);
if (problems.length) {
  for (const p of problems) console.log(`  ✗ ${p}`);
  console.log(`\n✗ DECISIONS CHECK FAILED: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log('\n✓ DECISIONS CHECK PASSED');
