# Session 6 · Reviewing a generated refactor (learner guide)

**The case: "The refactor that must not repeat the outage."** Trackwell Logistics tracks about **50,000 active
shipments** for Kartly. NorthStar Express goes live in **three weeks**. Claude Code generated **PR 214**, a
refactor of the carrier layer: seven changes, all tests green. Eighteen months ago a "small cleanup" of this
service caused **INC-0611**, a **six-hour** dashboard outage on a peak day. Since then: no generated change merges
without an evidence-based review. You are the reviewer.

Read first: [`docs/s6/case.md`](docs/s6/case.md), [`docs/s6/incident-INC-0611.md`](docs/s6/incident-INC-0611.md)
and [`docs/s6/review-checklist.md`](docs/s6/review-checklist.md).

Guided application 40 min: setup 5 · review 20 · check 5 · reconcile with a partner 10.

**Done means:** `npm run decisions -- --check` ends with `✓ DECISIONS CHECK PASSED`. Checkpoint: each decision
cites evidence.

No VM today? Do the review from the diffs and the recorded outputs in the candidate pack; the checkpoint is the same.

---

## Setup (5 min)

```bash
git clone https://github.com/vaibhavvashishtha/s6-refactor-review-lab.git
cd s6-refactor-review-lab
npm ci
npm run pin-sonnet
npm run doctor                  # ALL GOOD
```

New VM? First `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`.

Start from where Priya's demo ended (PR 214 with her decisions on changes 1 to 3):

```bash
git switch -c review/$(whoami) origin/s6/review-start
npm run pr
npm run replay -- all
```

Expected: `npm run pr` lists 7 changes. The replay ends with:

```
✗ CHANGED FROM BASELINE: 6 line(s). A refactor should not change behaviour: find out why.
```

All tests pass (`npm test` → 12 passed), and the behaviour changed anyway. Type **READY** in chat.

---

## Part 1 · Review changes 4 to 7 (20 min)

For each change, work down the checklist. Read **test diffs first**.

| What you want to know | Command |
| --- | --- |
| What one change does | `git show <sha>` (shas from `npm run pr`) |
| Behaviour at that change only | `git switch --detach <sha>`, then `npm test` and `npm run replay -- all`, then `git switch -` |
| Does anything still call it? | `git grep -n <name> main` |
| What the incident report says | `docs/s6/incident-INC-0611.md`, CF1 to CF4 and A1 to A4 |

You can ask Claude to gather evidence. It reports; **you** decide:

```bash
npm run task -- T-601
claude
```

```
Read docs/s6/review-checklist.md and docs/s6/incident-INC-0611.md. For change 4 of PR 214 (npm run pr
lists it), go through the checklist. For each question, run the command that answers it and show me the
command and its output. Don't make the accept/reject decision and don't edit docs/s6/decisions.md.
```

Things to notice:

- [ ] Change 4 says "events arrive in order from the queue". Does the incident report or the projection's own comment on `main` agree?
- [ ] At change 4's commit, does `npm test` pass? Then why does it pass on the PR branch?
- [ ] Change 5 adds an adapter. Which test covers it?
- [ ] Change 7 deletes a file. Who calls it?

Fill your rows in `docs/s6/decisions.md`: decision, why, the command in backticks, what you saw.

## Part 2 · Check (5 min)

```bash
npm run decisions -- --check
```

Fix each ✗. "LGTM", "looks fine" and "should be fine" are reassurance, and the check refuses them. Accepting a
change on an incident path needs a replay as evidence. Expected when you're done:

```
✓ every decision cites evidence (7/7)

✓ DECISIONS CHECK PASSED
```

Commit: `git add docs/s6/decisions.md && git commit -m "Review PR 214: decisions on changes 4 to 7"`

## Part 3 · Reconcile with your partner (10 min)

Compare decisions row by row. Where you disagree, **re-run the evidence, not the argument**. Write what you
disagreed on and how you settled it at the bottom of `decisions.md`, then run the check again.

---

## Stretch

1. **T-603 · decision record.** Fill `docs/s6/decision-record.md`: each line of the incident report, the change that
   touches it, the decision, the evidence. Farhan should be able to check it line by line.
2. **T-602 · correct the PR.** `git switch -c review/pr-214-fixes origin/s6/pr-214`, `npm run task -- T-602`, then
   ask Claude to apply your edits. Done when `npm run replay -- all` is ✓ SAME AS BASELINE and `npm test` passes.

Behind? `git diff origin/s6/review-start origin/s6/solution -- docs/s6/decisions.md` shows a finished review.

## Troubleshooting

| You see | Do this |
| --- | --- |
| `PR 214 not found` | `git fetch origin`, then `npm run pr` |
| `You are in 'detached HEAD' state` | Expected after `git switch --detach`. Go back with `git switch -` |
| Your decisions.md edits vanished | You edited while detached. `git switch -` back to your branch and redo, or `git stash` first |
| `Blocked by task boundary` | `npm run task -- T-601` (only `docs/s6/decisions.md` is in scope) |
| `Model blocked by guardrail` | `npm run pin-sonnet`, then restart `claude` |
| `No test files found` | You're in a subfolder. `cd "$(git rev-parse --show-toplevel)"`, then `npm test` (not `npx vitest`) |
| `sh: 1: tsx: not found` or `vitest: not found` | Dependencies aren't installed in this clone: `npm ci` |
| `fatal: invalid reference: s6/...` | The branches are under `origin/`: use `origin/s6/review-start` (or `git fetch origin` first) |
