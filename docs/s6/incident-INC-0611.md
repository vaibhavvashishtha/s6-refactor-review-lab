# INC-0611 · Tracking dashboard unavailable for six hours

**Date:** Wednesday 11 June 2025 (peak: Kartly's mid-year sale, day 1) · **Duration:** 10:40 to 16:45 IST
**Impact:** tracking dashboard down for customers, Kartly support and Trackwell operations; about 18,000
"where is my order" calls to Kartly support; carrier SwiftShip rate-limited Trackwell for the rest of the day.

## What happened

| Time | Event |
| --- | --- |
| 9 Jun | PR 141 "cleanup: simplify retries" merges. 600 changed lines, reviewed in 20 minutes: "LGTM, tests pass" |
| 11 Jun 10:31 | SwiftShip's API starts returning 503 under sale-day load |
| 10:33 | The status poller retries each failed call immediately, 6 times, and also retries 404s for cancelled shipments |
| 10:40 | Carrier calls go from about 50,000 to about 300,000 per polling cycle; the database connection pool is exhausted by waiting pollers; the dashboard stops responding |
| 12:05 | SwiftShip rate-limits Trackwell, which keeps the 503s coming |
| 16:20 | PR 141 reverted; pollers drained |
| 16:45 | Dashboard back |

## Contributing factors

1. **CF1.** PR 141 replaced the poller's exponential backoff with immediate retries on the carrier status poll
   (`src/tracking/poller.ts`, `src/tracking/retry.ts`).
2. **CF2.** Retries fired on every error, including 4xx (unknown or cancelled shipments) that can never succeed.
3. **CF3.** The tests passed because they tested the old retry helper, which still existed; nothing tested the
   path the poller actually used.
4. **CF4.** No one replayed a carrier failure before merge. The review checked that the diff "looked right".

## Actions (all done)

1. **A1.** Carrier calls retry at most 3 times with exponential backoff and jitter (`retryWithBackoff`, `POLL_RETRY`).
2. **A2.** Only transient errors retry: 5xx, 429, timeouts.
3. **A3.** Replay scenario `inc-0611` (`npm run replay -- inc-0611`) must match the baseline before any change to
   the poll path merges.
4. **A4.** No generated change merges without an evidence-based review (`docs/s6/review-checklist.md`).
