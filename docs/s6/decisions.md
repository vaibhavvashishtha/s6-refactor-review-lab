# Decisions for PR 214

Reviewer: Priya (changes 1 to 3, live in the demo) · Partner: you (changes 4 to 7)

One row per change (`npm run pr` lists them). Evidence = the command you ran, in backticks, and what it showed.
Decision = Accept, Accept with edit, or Reject. Check with `npm run decisions -- --check`.

| # | Change | Decision | Why | Evidence: command | What you saw |
| --- | --- | --- | --- | --- | --- |
| 1 | Rename fetchStatus to getCarrierStatus | Accept | Pure rename in the poller, its test and the replay script; no logic changes | `git show 293cabb` then `git switch --detach 293cabb; npm run replay -- all` | Only names change in the diff; replay ✓ SAME AS BASELINE |
| 2 | Extract a CarrierAdapter interface | Accept | Same code-to-status mapping, now looked up by carrier name; an unknown carrier name throws, which is a configuration error worth failing on | `git switch --detach 8cab948; npm test; npm run replay -- all` | 10 passed; replay ✓ SAME AS BASELINE |
| 3 | Use the shared withRetry helper for carrier calls | Reject | Undoes INC-0611 actions A1 and A2 on the poll path: no backoff, 404s retried, twice the carrier calls. Its new test covers withRetry, not the poller (CF3 again). Acceptable if the poller keeps retryWithBackoff with POLL_RETRY | `git switch --detach c2dfab6; npm run replay -- inc-0611` | ✗ 6 carrier calls per failed poll (baseline 3), waits 100 ms ×5 (baseline 500, 1000), 404 called 6 times (baseline 1), 300,000 calls per cycle at 50,000 shipments (baseline 150,000) |
| 4 | Simplify applyEvent | Reject | Removes the late-event guard. The queue does not order carrier scans (hub scanners upload in batches), so delivered shipments flip back to in transit. Restore the guard | `git switch --detach 3d4c2b9; npm test; npm run replay -- late-events` | ✗ projection test "ignores an event older than the status it already shows" fails; 39 of 500 delivered shipments shown as in transit again |
| 5 | Add the NorthStar Express adapter | Accept with edit | Codes match the NorthStar guide, but nothing tests the mapping. Edit: add tests/s6/northstar.test.ts covering all 8 codes before go-live | `git show f1fae99` and `git grep -n -i northstar -- tests` | Adapter registered; no test mentions NorthStar |
| 6 | Update projection test for the simplified applyEvent | Reject | Rewrites the test that caught change 4 so it expects the bug. This is why CI is green | `git show 84da64d` | Test renamed to "applies the latest event received"; expectation changed from DELIVERED to IN_TRANSIT |
| 7 | Remove unused legacy CSV import | Accept | Dead code: nothing calls parseManifest | `git grep -n parseManifest main` | Only the definition in src/tracking/legacy-csv-import.ts; after removal npm test still 12 passed |

## Where we disagreed, and how we settled it

- Change 2: Dev wanted "Accept with edit" to keep the old type union for carrier names. We re-ran the replay at that commit: unchanged. Accepted; the typed union is a follow-up, not a blocker.
- Change 7: one of us wanted to keep the CSV import "just in case". `git grep` found no caller; removal accepted.
