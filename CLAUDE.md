# CLAUDE.md

Lab repo for "Agentic Coding, Generation & Refactoring": Trackwell Logistics' shipment-tracking service
and PR 214, a generated refactor waiting for review.
Node 22, TypeScript run with `tsx`, vitest. No database, no server; carriers are faked in tests and replays.

- Work on one task card at a time. Run `npm run task -- <id>` first; change only the files in its `scope:`.
- Before you finish: `npm test` and `npm run scope` must pass.
- `docs/s6/incident-INC-0611.md` explains why retries and event ordering matter here. Read it before touching
  `src/tracking/poller.ts`, `retry.ts` or `projection.ts`.
- A review decision is the human's. You may run commands and report what they show; don't fill in a decision
  the human hasn't made.
- Imports use `.js` suffixes.
