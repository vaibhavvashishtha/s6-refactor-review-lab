# Decisions for PR 214

Reviewer: Priya (changes 1 to 3, live in the demo) · Partner: you (changes 4 to 7)

One row per change (`npm run pr` lists them). Evidence = the command you ran, in backticks, and what it showed.
Decision = Accept, Accept with edit, or Reject. Check with `npm run decisions -- --check`.

| # | Change | Decision | Why | Evidence: command | What you saw |
| --- | --- | --- | --- | --- | --- |
| 1 | Rename fetchStatus to getCarrierStatus | Accept | Pure rename in the poller, its test and the replay script; no logic changes | `git show 293cabb` then `git switch --detach 293cabb; npm run replay -- all` | Only names change in the diff; replay ✓ SAME AS BASELINE |
| 2 | Extract a CarrierAdapter interface | Accept | Same code-to-status mapping, now looked up by carrier name; an unknown carrier name throws, which is a configuration error worth failing on | `git switch --detach 8cab948; npm test; npm run replay -- all` | 10 passed; replay ✓ SAME AS BASELINE |
| 3 | Use the shared withRetry helper for carrier calls | Reject | Undoes INC-0611 actions A1 and A2 on the poll path: no backoff, 404s retried, twice the carrier calls. Its new test covers withRetry, not the poller (CF3 again). Acceptable if the poller keeps retryWithBackoff with POLL_RETRY | `git switch --detach c2dfab6; npm run replay -- inc-0611` | ✗ 6 carrier calls per failed poll (baseline 3), waits 100 ms ×5 (baseline 500, 1000), 404 called 6 times (baseline 1), 300,000 calls per cycle at 50,000 shipments (baseline 150,000) |
| 4 | Simplify applyEvent | | | | |
| 5 | Add the NorthStar Express adapter | | | | |
| 6 | Update projection test for the simplified applyEvent | | | | |
| 7 | Remove unused legacy CSV import | | | | |

## Where we disagreed, and how we settled it

- 
