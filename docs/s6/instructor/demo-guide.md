# Session 6 · Demo guide (instructor)

Priya reviews PR 214, changes 1 to 3, after showing one turn of the agentic build loop. 30 minutes, five moves.
Run everything on a throwaway branch, `live-s6`. Every move has a fallback branch.

Before class: `git switch -f main && git pull && npm ci && npm run doctor`, then rehearse once and reset (end of page).

A fresh GitHub clone has the `s6/` branches only under `origin/`, so every command below uses `origin/s6/...`.
Run every command from the repo root, and use `npm test` (never `npx vitest` from a subfolder: that finds no test files).
The PR 214 commit ids never change: 1 `293cabb` · 2 `8cab948` · 3 `c2dfab6` · 4 `3d4c2b9` · 5 `f1fae99` · 6 `84da64d` · 7 `11e3650`.

## Move 1 · One turn of the agentic loop (8 min)

```bash
git switch -C live-s6 origin/s6/demo-0-start
npm run task -- T-600
claude
```

Prompt (shift+tab into plan mode first, so the plan shows before any edit):

```
Implement tasks/T-600.md. Plan first: list the files you'll change and the test you'll add, then wait.
```

Approve the plan, then: `Go ahead. Write the test first and run it so we see it fail, then make the change,
then run npm test and npm run replay -- all.`

Say: context → plan → generate → run → self-check → **your** decision. The loop ends with a person, not a merge.
Expected: 11 passed; replay ✓ SAME AS BASELINE.
Fallback: `git switch -f -C live-s6 origin/s6/demo-1-loop`

## Move 2 · Read the PR as a list of changes (3 min)

```bash
git switch -f -C live-s6 origin/s6/pr-214
npm run pr          # 7 changes
npm test            # 12 passed
npm run replay -- all
```

Expected: `✗ CHANGED FROM BASELINE: 6 line(s)`. Say: green tests, changed behaviour. That gap is what review is for.
Don't explain the late-events lines: they are the learners' to find.

## Move 3 · Changes 1 and 2: accept, with evidence (5 min)

```bash
git show 293cabb                                                     # change 1: names only
git switch --detach 293cabb && npm run replay -- all ; git switch -
git switch --detach 8cab948 && npm test && npm run replay -- all ; git switch -
```

Expected at each: ✓ SAME AS BASELINE (change 2: 10 passed). Say: both touch the poller, an incident path, so
"looks fine" isn't enough; the replay at that exact commit is.

## Move 4 · Change 3: the retry change (8 min)

```bash
git show c2dfab6
git switch --detach c2dfab6 && npm run replay -- inc-0611 ; git switch -
```

Expected:

```
✗ carrier calls per failed poll: 6   (baseline on main: 3)
✗ waits between calls (ms): 100, 100, 100, 100, 100   (baseline on main: 500, 1000)
✗ calls for an unknown shipment (404): 6   (baseline on main: 1)
✗ carrier calls in one polling cycle at 50,000 shipments: 300000   (baseline on main: 150000)
```

Open the incident report: CF1 and CF2 again, word for word. Point at the new test: it tests `withRetry`, not
the poller (CF3). And `retry.ts`'s own tests still pass because nobody calls it any more. Reject.

## Move 5 · Write it on the PR (5 min)

Fill rows 1 to 3 of `docs/s6/decisions.md` (or switch to the fallback), then:

```bash
git switch -f -C live-s6 origin/s6/review-start     # fallback: Priya's rows 1 to 3
npm run decisions -- --check                 # ✗ (3/7): the rest is yours
```

Hand over: "Changes 4 to 7 are yours. One of them is as risky as change 3, and the suite won't tell you which."

## Reset after rehearsal or class

```bash
git switch -f main && git branch -D live-s6 2>/dev/null; rm -f .current-task; git status
```

## Answer key (instructor only; also on `s6/solution`)

| # | Decision | Evidence |
| --- | --- | --- |
| 1 | Accept | replay at the commit ✓ |
| 2 | Accept | 10 passed, replay ✓ |
| 3 | Reject (risky 1: CF1, CF2, CF3) | inc-0611: 6 calls, 100 ms waits, 404 retried, 300,000 per cycle |
| 4 | Reject (risky 2) | at its commit 1 test fails; late-events: 39 of 500 delivered shown in transit |
| 5 | Accept with edit: add NorthStar tests | no test mentions NorthStar |
| 6 | Reject: it rewrites the test that caught 4 | expectation DELIVERED → IN_TRANSIT |
| 7 | Accept | `git grep parseManifest main`: no caller |

The debrief branch `origin/s6/sample-decisions` is a rubber-stamp review ("LGTM", `npm test`, 12 passed on every row):
`git switch -f -C live-s6 origin/s6/sample-decisions && npm run decisions -- --check` fails it with 11 problems. Ask: would your team's review have caught it?
