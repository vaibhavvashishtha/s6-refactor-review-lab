# s6-refactor-review-lab

Lab repo for Session 6, "Agentic Coding, Generation & Refactoring" (C2).

## The case

Trackwell Logistics delivers Kartly's orders and tracks about 50,000 active shipments at a time. NorthStar
Express goes live in three weeks, and Claude Code generated PR 214 to refactor the carrier layer for it. A
rushed change to this service once caused a six-hour outage (INC-0611). You review PR 214 change by change and
decide accept, accept with edit, or reject, with evidence.

```mermaid
flowchart LR
  C[Carrier APIs<br/>SwiftShip · Dakota · NorthStar] -->|poll, retry with backoff| P[poller.ts]
  P --> A[adapters/<br/>code → status]
  A --> J[projection.ts<br/>ignores late events]
  J --> D[Tracking dashboard]
```

Start with [`LAB-S6.md`](LAB-S6.md). Instructors: [`docs/s6/instructor/demo-guide.md`](docs/s6/instructor/demo-guide.md).

| Command | What it does |
| --- | --- |
| `npm run check` | tests and typecheck |
| `npm run pr` | lists PR 214's seven changes and the files each touches |
| `npm run replay -- inc-0611` | the outage day: carrier answers 503; compares with the baseline from main |
| `npm run replay -- late-events` | late, out-of-order scans for 500 delivered shipments |
| `npm run decisions -- --check` | every decision in `docs/s6/decisions.md` cites evidence (the checkpoint) |
| `npm run task -- T-601` | sets the task boundary |
| `npm run scope` | checks your changes against the task's scope and limits |

Branches: `s6/pr-214` (the generated refactor), `s6/demo-0-start` and `s6/demo-1-loop` (the demo),
`s6/review-start` (PR 214 with the demo's decisions on changes 1 to 3: where learners start),
`s6/sample-decisions` (a rubber-stamp review, for the debrief), `s6/solution` (all decisions, the decision record
and PR 214 corrected).

Setup on the lab VM: [`docs/setup.md`](docs/setup.md).
