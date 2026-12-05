# Decision record · PR 214 against INC-0611

For Farhan and Sunita: each line of the incident report, which change in PR 214 touches it, what we decided,
and the evidence. Anyone can check it line by line.

| Incident line | What it says | PR 214 change | Decision | Evidence |
| --- | --- | --- | --- | --- |
| CF1 / A1 | Backoff on the carrier poll | 3 (c2dfab6) replaces it with a fixed 100 ms retry | Reject; poller keeps `retryWithBackoff` + `POLL_RETRY` | `npm run replay -- inc-0611` at c2dfab6: 6 calls, waits 100 ms ×5; after the fix ✓ 3 calls, waits 500, 1000 |
| CF2 / A2 | Retry only transient errors | 3 (c2dfab6) retries every error, including 404 | Reject (same change) | Same replay: 404 called 6 times; after the fix ✓ 1 |
| CF3 | Tests must exercise the path in use | 3 adds a test for `withRetry`, not the poller; 6 (84da64d) rewrites the projection test to expect the bug | Reject 6; restore the original test | `git show 84da64d`: expectation DELIVERED → IN_TRANSIT |
| CF4 / A3 | Replay before merge | All changes on incident paths (1, 2, 3, 4) | Replayed each at its own commit | `npm run replay -- all` per commit; results in decisions.md |
| A4 | Evidence-based review | All seven | Every decision cites a command and its output | `npm run decisions -- --check`: ✓ 7/7 |

**Not in the incident report, found in review:** change 4 (3d4c2b9) drops the late-event guard; 39 of 500 delivered
shipments would show as in transit again (`npm run replay -- late-events`). Rejected; guard restored.

**Residual risk we accept:** NorthStar's codes are mapped from its integration guide v2.3 and tested, but not yet seen
from its live API. We watch the nightly unknown-code report for the first week after go-live.

**Before merge:** revert change 3 on the poll path, revert changes 4 and 6, add the NorthStar tests (change 5).
Changes 1, 2 and 7 stay. Done on this branch: `npm run replay -- all` ✓ SAME AS BASELINE.
