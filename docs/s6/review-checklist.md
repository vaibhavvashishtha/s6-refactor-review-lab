# Review checklist for generated changes (Trackwell, since INC-0611)

Apply it to **each change** in the PR, not to the PR as a whole. Every answer is a command and what it showed.

Incident paths: `src/tracking/poller.ts` `src/tracking/retry.ts` `src/tracking/projection.ts` `src/shared/`

## Correctness
1. Does the change do what its title says, and nothing else? Show me: `git show <sha>`.
2. Did any **test** change in the same PR? Read test diffs **first**: a test changed to match new behaviour proves nothing.
3. Is there a test that exercises the code path the service actually uses (not an old helper)?

## Risk
4. Does it touch an incident path above, or error handling, retries, timeouts, ordering, or data the dashboard shows?
5. Could it make more calls to a carrier, or wait less between them?
6. Can it be reverted on its own?

## Regression exposure
7. Which behaviour could change for customers or operations?
8. Which replay or test shows that behaviour? Run it on this branch (`npm run replay -- <scenario>`): it compares with main.
9. Is anything deleted that something still calls? Show me: `git grep <name>`.

## Decide
- **Accept**: the evidence shows it's correct and behaviour is unchanged (or changed as intended).
- **Accept with edit**: fine once a named, small edit is made (say exactly what).
- **Reject**: the evidence shows a risk; say which one and what would make it acceptable.
A change on an incident path can only be accepted with a replay as evidence.
